/**
 * 地图与场景几何碰撞管理器
 * 负责各区域的物理边界、实体阻挡、地形纹理与环境装饰渲染
 */
export class MapManager {
  constructor() {
    this.currentZoneId = 0;
    this.obstacles = []; // 阻挡碰撞箱列表: [{ x, y, width, height }]
    this.zoneBounds = { minX: -600, maxX: 600, minY: -450, maxY: 450 };
  }

  setZone(zoneId, bounds = null, obstacles = []) {
    this.currentZoneId = zoneId;
    if (bounds) this.zoneBounds = bounds;
    this.obstacles = obstacles;
  }

  // 实体与地图障碍物的 AABB 阻挡物理推挤
  resolveEntityCollision(entity) {
    if (!entity) return;

    // 1. 区域外边界阻挡
    entity.x = Math.max(this.zoneBounds.minX + entity.radius, Math.min(this.zoneBounds.maxX - entity.radius, entity.x));
    entity.y = Math.max(this.zoneBounds.minY + entity.radius, Math.min(this.zoneBounds.maxY - entity.radius, entity.y));

    // 2. 内部矩形障碍物碰撞与滑动
    for (const obs of this.obstacles) {
      const halfW = obs.width / 2;
      const halfH = obs.height / 2;
      const nearestX = Math.max(obs.x - halfW, Math.min(entity.x, obs.x + halfW));
      const nearestY = Math.max(obs.y - halfH, Math.min(entity.y, obs.y + halfH));

      const dx = entity.x - nearestX;
      const dy = entity.y - nearestY;
      const dist = Math.hypot(dx, dy);

      if (dist < entity.radius) {
        const overlap = entity.radius - dist;
        if (dist === 0) {
          entity.x += overlap;
        } else {
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        }
      }
    }
  }

  draw(ctx) {
    ctx.save();
    const b = this.zoneBounds;

    // 绘制地板底色
    ctx.fillStyle = this._getZoneBgColor();
    ctx.fillRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);

    // 绘制装饰网格或地砖
    this._drawFloorPattern(ctx);

    // 绘制实心阻挡物 (墙壁、石柱、栅栏)
    for (const obs of this.obstacles) {
      ctx.fillStyle = obs.color || '#2c3e50';
      ctx.fillRect(obs.x - obs.width / 2, obs.y - obs.height / 2, obs.width, obs.height);
      ctx.strokeStyle = '#1a252f';
      ctx.lineWidth = 3;
      ctx.strokeRect(obs.x - obs.width / 2, obs.y - obs.height / 2, obs.width, obs.height);
    }

    // 绘制外边界围墙/光幕
    ctx.strokeStyle = this._getBorderColor();
    ctx.lineWidth = 4;
    ctx.strokeRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);

    ctx.restore();
  }

  _getZoneBgColor() {
    switch (this.currentZoneId) {
      case 0: return '#1e1412'; // 萧家迎客厅：古色木质大厅
      case 1: return '#141d16'; // 后山幽谷：深邃草木青石
      case 2: return '#1a1921'; // 乌坦城坊市：青石板街道
      case 3: return '#221516'; // 演武场：朱红石阶
      case 4: return '#0f1117'; // 加列家族地牢仓库：幽暗潮湿黑岩
      default: return '#121316';
    }
  }

  _getBorderColor() {
    switch (this.currentZoneId) {
      case 0: return 'rgba(230, 126, 34, 0.7)';
      case 1: return 'rgba(46, 213, 115, 0.7)';
      case 2: return 'rgba(112, 161, 255, 0.7)';
      case 3: return 'rgba(255, 71, 87, 0.7)';
      case 4: return 'rgba(155, 89, 182, 0.7)';
      default: return '#ffa502';
    }
  }

  _drawFloorPattern(ctx) {
    const b = this.zoneBounds;
    const step = 60;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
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
}
