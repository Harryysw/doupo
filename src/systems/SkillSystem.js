import { SkillsConfig } from '../data/skills.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 斗技系统
 * 处理萧炎的核心技能：吸掌 (引力拉拽)、八极崩 (寸劲+8重暗劲)、吹火掌 (范围轰飞)
 */
export class SkillSystem {
  constructor() {
    this.player = null;
    this.enemies = [];
    this.effects = [];
  }

  setContext(player, enemies) {
    this.player = player;
    this.enemies = enemies;
  }

  update(dt, input) {
    if (!this.player || this.player.isDead) return;

    // 1. 监听技能按键释放
    if (input.isJustPressed('KeyQ') && this.player.isSkillUnlocked('q') && this.player.cooldowns.q <= 0) {
      this._castVacuumPalm();
    }

    if (input.isJustPressed('KeyE') && this.player.isSkillUnlocked('e') && this.player.cooldowns.e <= 0) {
      this._castOctaneBlast();
    }

    if (input.isJustPressed('KeyR') && this.player.isSkillUnlocked('r') && this.player.cooldowns.r <= 0) {
      this._castFlameBlast();
    }

    // 2. 更新特效生命周期
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const ef = this.effects[i];
      ef.life -= dt;
      if (ef.life <= 0) {
        this.effects.splice(i, 1);
      }
    }
  }

  _castVacuumPalm() {
    const cfg = SkillsConfig.q;
    this.player.cooldowns.q = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'q', duration: cfg.cooldown });

    const aimAngle = this.player.aimAngle;
    this._addEffect({
      type: 'arc',
      x: this.player.x,
      y: this.player.y,
      angle: aimAngle,
      range: cfg.range,
      arc: cfg.angleArc,
      color: cfg.effectColor,
      life: 0.28,
      maxLife: 0.28
    });

    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= cfg.range && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        // 如果不是霸体Boss，强行拉拽
        if (!e.isBoss || e.isPoiseBroken) {
          e.vx = -Math.cos(angle) * cfg.pullForce;
          e.vy = -Math.sin(angle) * cfg.pullForce;
          e.stunTimer = cfg.stunDuration;
        }
        e.takeDamage(cfg.damage, false);
      }
    }
  }

  _castOctaneBlast() {
    const cfg = SkillsConfig.e;
    this.player.cooldowns.e = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'e', duration: cfg.cooldown });

    const aimAngle = this.player.aimAngle;
    this._addEffect({
      type: 'blast',
      x: this.player.x + Math.cos(aimAngle) * 35,
      y: this.player.y + Math.sin(aimAngle) * 35,
      radius: cfg.range,
      color: cfg.effectColor,
      life: 0.3,
      maxLife: 0.3
    });

    let hitAny = false;
    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= cfg.range + e.radius && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        hitAny = true;
        // 初段高伤
        e.takeDamage(cfg.initialDamage);

        // 强力击退
        if (!e.isBoss || e.isPoiseBroken) {
          e.applyImpulse(Math.cos(aimAngle) * cfg.knockback, Math.sin(aimAngle) * cfg.knockback);
          e.stunTimer = 0.8;
        }

        // 附加 8 重暗劲池
        e.buffs.push({
          type: 'darkForce',
          timer: cfg.darkForceDelay,
          ticks: cfg.darkForceTicks,
          interval: cfg.darkForceTickInterval,
          tickDamage: cfg.darkForceTickDamage
        });
      }
    }

    if (hitAny) {
      globalEvents.emit('triggerHitstop', cfg.hitstop);
      globalEvents.emit('triggerScreenShake', cfg.screenShake);
    }
  }

  _castFlameBlast() {
    const cfg = SkillsConfig.r;
    this.player.cooldowns.r = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'r', duration: cfg.cooldown });

    const aimAngle = this.player.aimAngle;
    this._addEffect({
      type: 'cone',
      x: this.player.x,
      y: this.player.y,
      angle: aimAngle,
      range: cfg.range,
      arc: cfg.angleArc,
      color: cfg.effectColor,
      life: 0.32,
      maxLife: 0.32
    });

    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= cfg.range && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        e.takeDamage(cfg.damage);
        if (!e.isBoss || e.isPoiseBroken) {
          e.applyImpulse(Math.cos(angle) * cfg.knockback, Math.sin(angle) * cfg.knockback);
        }
        e.buffs.push({ type: 'burn', timer: cfg.burnDuration });
      }
    }
  }

  _addEffect(effect) {
    this.effects.push(effect);
  }

  draw(ctx) {
    ctx.save();
    for (const ef of this.effects) {
      const alpha = ef.life / ef.maxLife;
      ctx.fillStyle = ef.color;
      ctx.globalAlpha = alpha * 0.5;

      ctx.beginPath();
      if (ef.type === 'blast') {
        ctx.arc(ef.x, ef.y, ef.radius * (2 - alpha), 0, Math.PI * 2);
      } else if (ef.type === 'cone' || ef.type === 'arc') {
        ctx.moveTo(ef.x, ef.y);
        ctx.arc(ef.x, ef.y, ef.range, ef.angle - ef.arc / 2, ef.angle + ef.arc / 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  _normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }
}
