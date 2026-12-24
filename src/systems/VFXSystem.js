import { globalEvents } from '../core/EventBus.js';

/**
 * 统一视觉特效渲染系统 (VFXSystem)
 * 消费全局 spawnEffect 事件，负责月牙渐细刃风刀光、火星、闪避残影、冲击波与爆发光环渲染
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
      (data.type === 'slash' ? 0.17 :
       data.type === 'dashTrail' ? 0.24 :
       data.type === 'smashShockwave' ? 0.35 : 0.3);

    const sparks = [];
    if (data.type === 'slash') {
      const arc = data.arc || 1.2;
      const baseAngle = data.angle || 0;
      const range = data.range || 68;
      for (let i = 0; i < 6; i++) {
        const a = baseAngle + (Math.random() - 0.5) * arc * 0.9;
        sparks.push({
          angle: a,
          dist: range * (0.65 + Math.random() * 0.35),
          speed: 75 + Math.random() * 90,
          size: 1.5 + Math.random() * 2.2
        });
      }
    }

    this.effects.push({
      ...data,
      sparks,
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
        // 国风月牙渐细刃风（首尾尖锐、中段高亮渐变，彻底告别等宽卡通圆弧）
        ctx.save();
        ctx.translate(ef.x, ef.y - 12);
        ctx.rotate(ef.angle || 0);

        const outerR = (ef.range || 72) * (0.76 + progress * 0.22);
        const thickness = (12 + (ef.heavy ? 6 : 0)) * ratio;
        const halfArc = (ef.arc || 1.25) * 0.52;

        // 构造尖端闭合的月牙刃风路径
        const grad = ctx.createRadialGradient(0, 0, Math.max(4, outerR - thickness * 1.4), 0, 0, outerR + 4);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.55, ef.color || '#ffb142');
        grad.addColorStop(0.88, '#fff7d6');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.globalAlpha = ratio * 0.88;
        ctx.fillStyle = grad;
        ctx.beginPath();
        const segs = 14;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const a = -halfArc + u * halfArc * 2;
          const px = Math.cos(a) * outerR;
          const py = Math.sin(a) * outerR;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = segs; i >= 0; i--) {
          const u = i / segs;
          const a = -halfArc + u * halfArc * 2;
          const taper = Math.sin(u * Math.PI); // 两端收尖至 0，中段最饱满
          const innerR = Math.max(8, outerR - thickness * taper);
          ctx.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
        }
        ctx.closePath();
        ctx.fill();

        // 随刀锋甩出的细碎玄火火星
        ctx.restore();
        if (ef.sparks && ef.sparks.length > 0) {
          ctx.save();
          ctx.globalAlpha = ratio * 0.9;
          ctx.fillStyle = '#ffeaa7';
          for (const sp of ef.sparks) {
            const d = sp.dist + progress * sp.speed * 0.25;
            const sx = ef.x + Math.cos(sp.angle) * d;
            const sy = ef.y - 12 + Math.sin(sp.angle) * d;
            ctx.beginPath();
            ctx.arc(sx, sy, sp.size * ratio, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (ef.type === 'dashTrail') {
        ctx.save();
        ctx.globalAlpha = ratio * 0.45;
        ctx.fillStyle = ef.color || 'rgba(0, 210, 255, 0.45)';
        for (let k = 0; k < 3; k++) {
          const offset = k * 14;
          ctx.beginPath();
          ctx.ellipse(
            ef.x - Math.cos(ef.angle) * offset,
            ef.y + 8 - Math.sin(ef.angle) * offset * 0.5,
            13 - k * 2.5,
            5 - k * 0.8,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();
      } else if (ef.type === 'smashShockwave') {
        // 贴地椭圆形寸劲气浪冲击波
        ctx.save();
        const r = ef.radius * (0.35 + progress * 0.72);
        ctx.globalAlpha = ratio * 0.82;
        ctx.strokeStyle = ef.color || '#ff3838';
        ctx.lineWidth = 6 * ratio + 1.5;
        ctx.beginPath();
        ctx.ellipse(ef.x, ef.y + 8, r, r * 0.46, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = ratio * 0.18;
        ctx.fillStyle = ef.color || '#ff3838';
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'blast') {
        ctx.save();
        const r = (ef.radius || 40) * (0.32 + progress * 0.78);
        ctx.globalAlpha = ratio * 0.62;
        ctx.strokeStyle = ef.color || '#ffa502';
        ctx.lineWidth = 4 * ratio + 1;
        ctx.beginPath();
        ctx.ellipse(ef.x, ef.y + 6, r, r * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = ratio * 0.16;
        ctx.fillStyle = ef.color || '#ffa502';
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}
