import { TextureManager } from './TextureManager.js';
/**
 * 地图与场景几何碰撞管理器
 * 负责各区域的物理边界、障碍物与实心道具阻挡、投射物撞墙检测及场景主题底色渲染
 */
export class MapManager {
  constructor() {
    this.currentSceneId = 'xiao_plaza';
    this.currentTheme = 'plaza';
    this.textures = new TextureManager();
    this.obstacles = []; // [{ x, y, width, height, color }]
    this.zoneBounds = { minX: -600, maxX: 600, minY: -450, maxY: 450 };
  }

  setZone(sceneId, bounds = null, obstacles = [], theme = null) {
    this.currentSceneId = sceneId;
    this.currentTheme = theme || sceneId;
    if (bounds) this.zoneBounds = bounds;
    this.obstacles = obstacles;
  }

  // 实体与地图边界、矩形障碍物、实心木箱的物理阻挡推挤
  resolveEntityCollision(entity, solidProps = []) {
    if (!entity) return;

    // 1. 区域外边界阻挡
    entity.x = Math.max(this.zoneBounds.minX + entity.radius, Math.min(this.zoneBounds.maxX - entity.radius, entity.x));
    entity.y = Math.max(this.zoneBounds.minY + entity.radius, Math.min(this.zoneBounds.maxY - entity.radius, entity.y));

    // 2. 内部矩形障碍物碰撞与滑动
    for (const obs of this.obstacles) {
      this._pushOutRect(entity, obs.x, obs.y, obs.width, obs.height);
    }

    // 3. 实心可破坏木箱阻挡
    for (const prop of solidProps) {
      if (prop.isDead || !prop.isSolid) continue;
      if (prop.propType === 'crate') {
        this._pushOutRect(entity, prop.x, prop.y, prop.radius * 2, prop.radius * 2);
      } else if (prop.propType === 'obstacle') {
        this._pushOutRect(entity, prop.x, prop.y, prop.width, prop.height);
      }
    }
  }

  _pushOutRect(entity, rx, ry, rw, rh) {
    const halfW = rw / 2;
    const halfH = rh / 2;
    const nearestX = Math.max(rx - halfW, Math.min(entity.x, rx + halfW));
    const nearestY = Math.max(ry - halfH, Math.min(entity.y, ry + halfH));

    const dx = entity.x - nearestX;
    const dy = entity.y - nearestY;
    const dist = Math.hypot(dx, dy);

    if (dist < entity.radius) {
      if (dist === 0) {
        // 实体中心落入障碍矩形内部时，按四边最小穿透轴推出，避免突兀单向横弹
        const penLeft = Math.abs(entity.x - (rx - halfW));
        const penRight = Math.abs((rx + halfW) - entity.x);
        const penTop = Math.abs(entity.y - (ry - halfH));
        const penBottom = Math.abs((ry + halfH) - entity.y);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penTop) {
          entity.y = ry - halfH - entity.radius;
        } else if (minPen === penBottom) {
          entity.y = ry + halfH + entity.radius;
        } else if (minPen === penLeft) {
          entity.x = rx - halfW - entity.radius;
        } else {
          entity.x = rx + halfW + entity.radius;
        }
      } else {
        const overlap = entity.radius - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    }
  }

  // 检测点/投射物是否撞到墙体或出界
  isPointBlocked(x, y, radius = 0) {
    const b = this.zoneBounds;
    if (x - radius < b.minX || x + radius > b.maxX || y - radius < b.minY || y + radius > b.maxY) {
      return true;
    }
    for (const obs of this.obstacles) {
      const halfW = obs.width / 2 + radius;
      const halfH = obs.height / 2 + radius;
      if (Math.abs(x - obs.x) <= halfW && Math.abs(y - obs.y) <= halfH) {
        return true;
      }
    }
    return false;
  }

  draw(ctx) {
    ctx.save();
    const b = this.zoneBounds;

    // 1. 绘制地板底色与程序化无缝地砖贴图
    ctx.fillStyle = this._getZoneBgColor();
    ctx.fillRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
    const pat = this.textures.getPattern(ctx, this.currentTheme);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
    }

    // 2. 绘制装饰网格或地砖
    this._drawFloorPattern(ctx);

    // 2.5 场景专属地景装饰（如加列别院柳席卧房的紫檀红帐大床与暖红烛影）
    if (this.currentTheme === 'bedchamber') {
      this._drawBedchamberDecor(ctx);
    } else if (this.currentTheme === 'arena') {
      // 演武场中央鎏金比武圈
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 195, 18, 0.32)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 107, 129, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (this.currentTheme === 'hall') {
      // 迎客正堂中央红毯走道
      ctx.save();
      ctx.fillStyle = 'rgba(155, 28, 38, 0.34)';
      ctx.fillRect(-75, b.minY + 30, 150, b.maxY - b.minY - 60);
      ctx.strokeStyle = 'rgba(241, 196, 15, 0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-71, b.minY + 34, 142, b.maxY - b.minY - 68);
      ctx.restore();
    }

    // 3. 绘制实心阻挡物 (墙壁、石柱、山岩、栅栏)
    for (const obs of this.obstacles) {
      const left = obs.x - obs.width / 2;
      const top = obs.y - obs.height / 2;
      ctx.fillStyle = obs.color || '#2c3e50';
      ctx.fillRect(left, top, obs.width, obs.height);
      // 顶部高光立体边
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(left, top, obs.width, Math.min(6, obs.height));
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(left, top, obs.width, obs.height);
    }

    // 4. 绘制外边界围墙/光幕
    ctx.strokeStyle = this._getBorderColor();
    ctx.lineWidth = 4;
    ctx.strokeRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);

    ctx.restore();
  }

  _getZoneBgColor() {
    switch (this.currentTheme) {
      case 'plaza':
      case 'xiao_plaza': return '#1d1917'; // 萧家青石广场
      case 'hall':
      case 'xiao_hall': return '#221512';  // 萧家朱木正堂
      case 'mountain':
      case 'xiao_mountain': return '#131f16'; // 后山翠绿松林
      case 'cave':
      case 'xiao_cave': return '#111624'; // 瀑布幽蓝溶洞
      case 'nightMarket':
      case 'wutan_street': return '#1a1824'; // 乌坦坊市青石街
      case 'auction':
      case 'wutan_auction': return '#241418'; // 米特尔绯红鉴宝厅
      case 'arena':
      case 'xiao_arena': return '#261617'; // 演武场红石擂台
      case 'bedchamber': return '#1c1015'; // 加列别院暖暗红木卧房
      case 'dungeon':
      case 'jialie_dungeon': return '#0d1016'; // 加列幽暗黑岩暗牢
      default: return '#16181e';
    }
  }

  _getBorderColor() {
    switch (this.currentTheme) {
      case 'plaza':
      case 'xiao_plaza': return 'rgba(241, 196, 15, 0.65)';
      case 'hall':
      case 'xiao_hall': return 'rgba(230, 126, 34, 0.75)';
      case 'mountain':
      case 'xiao_mountain': return 'rgba(46, 213, 115, 0.7)';
      case 'cave':
      case 'xiao_cave': return 'rgba(112, 161, 255, 0.75)';
      case 'nightMarket':
      case 'wutan_street': return 'rgba(255, 165, 2, 0.7)';
      case 'auction':
      case 'wutan_auction': return 'rgba(232, 65, 24, 0.75)';
      case 'arena':
      case 'xiao_arena': return 'rgba(255, 71, 87, 0.8)';
      case 'bedchamber': return 'rgba(232, 65, 24, 0.72)';
      case 'dungeon':
      case 'jialie_dungeon': return 'rgba(155, 89, 182, 0.75)';
      default: return '#ffa502';
    }
  }

  _drawFloorPattern(ctx) {
    const b = this.zoneBounds;
    const step = 60;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;

    for (let x = b.minX; x <= b.maxX; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, b.minY);
      ctx.lineTo(x, b.maxY);
      ctx.stroke();
    }
    for (let y = b.minY; y <= b.maxY; y += step) {
      ctx.beginPath();
      ctx.moveTo(b.minX, y);
      ctx.lineTo(b.maxX, y);
      ctx.stroke();
    }
  }

  _drawBedchamberDecor(ctx) {
    ctx.save();
    // 暖红地毯
    ctx.fillStyle = 'rgba(165, 38, 48, 0.24)';
    ctx.fillRect(-150, -75, 300, 190);
    ctx.strokeStyle = 'rgba(255, 195, 113, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-146, -71, 292, 182);

    // 雕花紫檀红帐大床（位于 x=0, y=20）
    const bx = -76;
    const by = -32;
    const bw = 152;
    const bh = 96;

    // 暖色烛火光晕
    const glow = ctx.createRadialGradient(0, 16, 10, 0, 16, 175);
    glow.addColorStop(0, 'rgba(255, 140, 66, 0.22)');
    glow.addColorStop(1, 'rgba(255, 140, 66, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 16, 175, 0, Math.PI * 2);
    ctx.fill();

    // 紫檀木床架
    ctx.fillStyle = '#3d1c1a';
    ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    ctx.strokeStyle = '#c49a6c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx - 6, by - 6, bw + 12, bh + 12);

    // 锦缎红被褥
    ctx.fillStyle = '#8b1e2d';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#b32d3d';
    ctx.fillRect(bx + 10, by + 26, bw - 20, bh - 34);

    // 金丝绣枕
    ctx.fillStyle = '#f3d285';
    ctx.fillRect(bx + 22, by + 6, 44, 16);
    ctx.fillRect(bx + bw - 66, by + 6, 44, 16);

    // 四角红纱帐柱
    ctx.fillStyle = '#e84118';
    const posts = [
      [bx - 4, by - 4],
      [bx + bw + 4, by - 4],
      [bx - 4, by + bh + 4],
      [bx + bw + 4, by + bh + 4]
    ];
    for (const [px, py] of posts) {
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 卧榻标签
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(255, 220, 175, 0.72)';
    ctx.textAlign = 'center';
    ctx.fillText('红帐雕花床榻', 0, by + bh + 22);
    ctx.restore();
  }
}
