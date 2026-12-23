/**
 * 程序化场景地面贴图生成器 (TextureManager)
 * 为每个主题离线烘焙无缝 128x128 CanvasPattern 地砖纹理，消除单调纯色地板
 */
export class TextureManager {
  constructor() {
    this.cache = new Map();
  }

  getPattern(ctx, theme) {
    const key = this._normalizeTheme(theme);
    if (this.cache.has(key)) return this.cache.get(key);
    if (typeof document === 'undefined') return null;

    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    const tctx = tile.getContext('2d');
    if (!tctx) return null;

    switch (key) {
      case 'plaza':
        this._paintStonePlaza(tctx);
        break;
      case 'hall':
        this._paintWoodHall(tctx);
        break;
      case 'mountain':
        this._paintMountainGrass(tctx);
        break;
      case 'cave':
        this._paintCaveBasalt(tctx);
        break;
      case 'nightMarket':
        this._paintCobbleStreet(tctx);
        break;
      case 'auction':
        this._paintAuctionVelvet(tctx);
        break;
      case 'arena':
        this._paintArenaStone(tctx);
        break;
      case 'bedchamber':
        this._paintBedchamberWood(tctx);
        break;
      default:
        this._paintStonePlaza(tctx);
        break;
    }

    const pattern = ctx.createPattern(tile, 'repeat');
    this.cache.set(key, pattern);
    return pattern;
  }

  _normalizeTheme(theme) {
    if (!theme) return 'plaza';
    if (theme === 'xiao_plaza') return 'plaza';
    if (theme === 'xiao_hall') return 'hall';
    if (theme === 'xiao_mountain') return 'mountain';
    if (theme === 'xiao_cave') return 'cave';
    if (theme === 'wutan_street') return 'nightMarket';
    if (theme === 'wutan_auction') return 'auction';
    if (theme === 'xiao_arena') return 'arena';
    if (theme === 'jialie_dungeon' || theme === 'dungeon') return 'bedchamber';
    return theme;
  }

  _paintStonePlaza(ctx) {
    ctx.fillStyle = '#23201e';
    ctx.fillRect(0, 0, 128, 128);
    // 交错青石砖块
    const rects = [
      [2, 2, 60, 60], [66, 2, 60, 60],
      [2, 66, 30, 60], [36, 66, 60, 60], [100, 66, 26, 60]
    ];
    for (let i = 0; i < rects.length; i++) {
      const [x, y, w, h] = rects[i];
      ctx.fillStyle = i % 2 === 0 ? '#2b2724' : '#262320';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255, 240, 210, 0.035)';
      ctx.fillRect(x, y, w, 3);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(x, y + h - 3, w, 3);
    }
    // 细微石纹噪点
    for (let i = 0; i < 48; i++) {
      const x = (i * 37) % 128;
      const y = (i * 53) % 128;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,215,140,0.04)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  _paintWoodHall(ctx) {
    ctx.fillStyle = '#261712';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) {
      ctx.fillStyle = (y / 32) % 2 === 0 ? '#2f1c16' : '#291813';
      ctx.fillRect(0, y + 1, 128, 30);
      ctx.fillStyle = 'rgba(255, 190, 120, 0.04)';
      ctx.fillRect(0, y + 2, 128, 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    // 拼接木缝
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.moveTo(64, 0); ctx.lineTo(64, 32);
    ctx.moveTo(32, 32); ctx.lineTo(32, 64);
    ctx.moveTo(96, 64); ctx.lineTo(96, 96);
    ctx.moveTo(48, 96); ctx.lineTo(48, 128);
    ctx.stroke();
  }

  _paintMountainGrass(ctx) {
    ctx.fillStyle = '#152418';
    ctx.fillRect(0, 0, 128, 128);
    // 斑驳苔藓与草丛
    for (let i = 0; i < 36; i++) {
      const x = (i * 29 + 11) % 128;
      const y = (i * 47 + 7) % 128;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(46, 213, 115, 0.07)' : 'rgba(18, 56, 30, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 6), 0, Math.PI * 2);
      ctx.fill();
    }
    // 细草叶与小石子
    ctx.strokeStyle = 'rgba(85, 239, 196, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const x = (i * 41) % 124 + 2;
      const y = (i * 67) % 124 + 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y - 5);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y - 6);
      ctx.stroke();
    }
  }

  _paintCaveBasalt(ctx) {
    ctx.fillStyle = '#101522';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 24; i++) {
      const x = (i * 31) % 128;
      const y = (i * 59) % 128;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(112, 161, 255, 0.08)' : 'rgba(255, 255, 255, 0.025)';
      ctx.beginPath();
      ctx.arc(x, y, 6 + (i % 8), 0, Math.PI * 2);
      ctx.fill();
    }
    // 幽蓝晶脉细裂纹
    ctx.strokeStyle = 'rgba(112, 161, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, 22); ctx.lineTo(44, 38); ctx.lineTo(62, 29);
    ctx.moveTo(76, 86); ctx.lineTo(108, 102);
    ctx.stroke();
  }

  _paintCobbleStreet(ctx) {
    ctx.fillStyle = '#1b1a26';
    ctx.fillRect(0, 0, 128, 128);
    for (let row = 0; row < 4; row++) {
      const offset = (row % 2) * 16;
      for (let col = -1; col < 5; col++) {
        const x = col * 32 + offset + 2;
        const y = row * 32 + 2;
        ctx.fillStyle = (row + col) % 2 === 0 ? '#242233' : '#201e2d';
        ctx.fillRect(x, y, 28, 28);
        ctx.fillStyle = 'rgba(255, 190, 90, 0.045)';
        ctx.fillRect(x, y, 28, 2);
      }
    }
  }

  _paintAuctionVelvet(ctx) {
    ctx.fillStyle = '#27131a';
    ctx.fillRect(0, 0, 128, 128);
    // 菱形暗金花纹
    ctx.strokeStyle = 'rgba(241, 196, 15, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 128; x += 64) {
      for (let y = 0; y <= 128; y += 64) {
        ctx.beginPath();
        ctx.moveTo(x + 32, y + 6);
        ctx.lineTo(x + 58, y + 32);
        ctx.lineTo(x + 32, y + 58);
        ctx.lineTo(x + 6, y + 32);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  _paintArenaStone(ctx) {
    ctx.fillStyle = '#291a19';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 64) {
      for (let y = 0; y < 128; y += 64) {
        ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#32201e' : '#2d1c1b';
        ctx.fillRect(x + 2, y + 2, 60, 60);
        ctx.strokeStyle = 'rgba(255, 165, 2, 0.06)';
        ctx.strokeRect(x + 4, y + 4, 56, 56);
      }
    }
  }

  _paintBedchamberWood(ctx) {
    ctx.fillStyle = '#1f1216';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 24) {
      ctx.fillStyle = (y / 24) % 2 === 0 ? '#28161c' : '#231318';
      ctx.fillRect(0, y + 1, 128, 22);
      ctx.fillStyle = 'rgba(255, 140, 100, 0.035)';
      ctx.fillRect(0, y + 2, 128, 2);
    }
  }
}
