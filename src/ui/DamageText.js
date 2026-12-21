import { globalEvents } from '../core/EventBus.js';

/**
 * 战斗飘字与打击跳字系统
 */
export class DamageTextManager {
  constructor() {
    this.texts = [];

    globalEvents.on('spawnDamageText', (data) => {
      this.texts.push({
        x: data.x,
        y: data.y,
        text: data.text,
        color: data.color || '#ffffff',
        size: data.size || 16,
        life: 0.9,
        maxLife: 0.9
      });
    });
  }

  update(dt) {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.y -= 45 * dt; // 向上缓缓飘浮
      if (t.life <= 0) {
        this.texts.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    for (const t of this.texts) {
      const alpha = Math.max(0, t.life / t.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = t.color;
      ctx.font = `bold ${t.size}px 'Microsoft YaHei', sans-serif`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }
}
