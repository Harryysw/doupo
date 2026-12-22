import { globalEvents } from '../core/EventBus.js';

/**
 * 统一视觉特效渲染系统 (VFXSystem)
 * 消费全局 spawnEffect 事件，负责普攻刀光/拳风、闪避残影、冲击波与爆发光环渲染
 */
export class VFXSystem {
  constructor() {
    this.effects = [];

    globalEvents.on('spawnEffect', (data) => {
      this._spawn(data);
    });
  }

  _spawn(data) {
    const duration =
      data.duration ||
      (data.type === 'slash' ? 0.16 :
       data.type === 'dashTrail' ? 0.24 :
       data.type === 'smashShockwave' ? 0.35 : 0.3);

    this.effects.push({
      ...data,
      life: duration,
      maxLife: duration
    });
  }

  clear() {
    this.effects.length = 0;
  }

  update(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      this.effects[i].life -= dt;
      if (this.effects[i].life <= 0) {
        this.effects.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    if (this.effects.length === 0) return;
    ctx.save();

    for (const ef of this.effects) {
      const ratio = Math.max(0, ef.life / ef.maxLife);
      const progress = 1 - ratio;

      if (ef.type === 'slash') {
        ctx.save();
        ctx.globalAlpha = ratio * 0.75;
        ctx.strokeStyle = ef.color || '#ffffff';
        ctx.lineWidth = 10 * ratio + 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.range * (0.75 + progress * 0.25), ef.angle - ef.arc / 2, ef.angle + ef.arc / 2);
        ctx.stroke();
        ctx.restore();
      } else if (ef.type === 'dashTrail') {
        ctx.save();
        ctx.globalAlpha = ratio * 0.6;
        ctx.fillStyle = ef.color || 'rgba(255, 71, 87, 0.6)';
        for (let k = 0; k < 3; k++) {
          const offset = k * 14;
          ctx.beginPath();
          ctx.arc(
            ef.x - Math.cos(ef.angle) * offset,
            ef.y - Math.sin(ef.angle) * offset,
            15 - k * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();
      } else if (ef.type === 'smashShockwave') {
        ctx.save();
        const r = ef.radius * (0.35 + progress * 0.75);
        ctx.globalAlpha = ratio * 0.85;
        ctx.strokeStyle = ef.color || '#ff3838';
        ctx.lineWidth = 8 * ratio + 2;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = ratio * 0.25;
        ctx.fillStyle = ef.color || '#ff3838';
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'blast') {
        ctx.save();
        const r = (ef.radius || 40) * (0.3 + progress * 0.8);
        ctx.globalAlpha = ratio * 0.65;
        ctx.strokeStyle = ef.color || '#ffa502';
        ctx.lineWidth = 5 * ratio + 1;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = ratio * 0.22;
        ctx.fillStyle = ef.color || '#ffa502';
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}
