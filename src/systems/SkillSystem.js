import { SkillsConfig } from '../data/skills.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 斗技系统 (含四阶熟练度质变：入门 → 小成 → 大成 → 圆满)
 * 处理萧炎核心技能：吸掌 (引力拉拽)、八极崩 (寸劲+暗劲)、吹火掌 (范围轰飞+真实灼烧)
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

  clearEffects() {
    this.effects.length = 0;
  }

  update(dt, input) {
    if (!this.player || this.player.isDead) return;

    // 1. 监听技能按键释放
    if (input.isActionJustPressed('skillQ') && this.player.isSkillUnlocked('q') && this.player.cooldowns.q <= 0) {
      this._castVacuumPalm();
    }

    if (input.isActionJustPressed('skillE') && this.player.isSkillUnlocked('e') && this.player.cooldowns.e <= 0) {
      this._castOctaneBlast();
    }

    if (input.isActionJustPressed('skillR') && this.player.isSkillUnlocked('r') && this.player.cooldowns.r <= 0) {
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

  _tryPayDouqi(cost) {
    if (!cost) return true;
    if (!this.player.consumeDouqi(cost)) {
      globalEvents.emit('spawnDamageText', {
        x: this.player.x,
        y: this.player.y - 24,
        text: `斗气不足 (需${cost})`,
        color: '#70a1ff',
        size: 15
      });
      return false;
    }
    return true;
  }

  _castVacuumPalm() {
    const cfg = SkillsConfig.q;
    const mastery = this.player.getSkillMastery('q');
    // 小成降耗 -4，大成范围+45与硬直+0.25s，圆满命中返还+8斗气
    const douqiCost = Math.max(8, cfg.douqiCost - (mastery.tier >= 1 ? 4 : 0));
    if (!this._tryPayDouqi(douqiCost)) return;

    if (this.player.isMeditating) this.player.stopMeditating();
    this.player.cooldowns.q = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'q', duration: cfg.cooldown });

    const mult = this.player.getEffectiveAttackMult();
    const range = cfg.range + (mastery.tier >= 2 ? 45 : 0);
    const stunDuration = cfg.stunDuration + (mastery.tier >= 2 ? 0.25 : 0);
    const aimAngle = this.player.aimAngle;

    this._addEffect({
      type: 'arc',
      x: this.player.x,
      y: this.player.y,
      angle: aimAngle,
      range,
      arc: cfg.angleArc,
      color: cfg.effectColor,
      life: 0.28,
      maxLife: 0.28
    });

    let hitAny = false;
    let hitDummy = false;
    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= range + e.radius && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        hitAny = true;
        if (e.type === 'dummy') hitDummy = true;
        e.vacuumPullTimer = 2.2; // 2.2秒内接【吹火掌】触发原著【吸吐对冲】组合技
        if (e.type === 'liuxi' && e.isWindingUp) {
          e.isWindingUp = false;
          e.windupTimer = 0;
          e.stunTimer = Math.max(e.stunTimer, 1.4);
          globalEvents.emit('spawnDamageText', {
            x: e.x,
            y: e.y - 38,
            text: '吸掌打断毒术施法!',
            color: '#00f0ff',
            size: 16
          });
        }
        if (!e.isBoss || e.isPoiseBroken) {
          e.vx = -Math.cos(angle) * cfg.pullForce;
          e.vy = -Math.sin(angle) * cfg.pullForce;
          e.stunTimer = Math.max(e.stunTimer, stunDuration);
        }
        const qDmg = Math.round(cfg.damage * mult * (e.weakenedTimer > 0 ? 1.5 : 1.0));
        e.takeDamage(qDmg, false, '#00f0ff', cfg.poiseDamage || 12);
      }
    }

    if (hitAny) {
      this.player.gainSkillProficiency('q', hitDummy ? 10 : 14);
      if (mastery.tier >= 3) {
        this.player.gainDouqi(8);
      }
    }
  }

  _castOctaneBlast() {
    const cfg = SkillsConfig.e;
    if (!this._tryPayDouqi(cfg.douqiCost)) return;

    if (this.player.isMeditating) this.player.stopMeditating();
    const mastery = this.player.getSkillMastery('e');
    // 入门 3 重暗劲 → 小成 5 重暗劲 → 大成 8 重暗劲(+20破韧) → 圆满 8 重高伤暗劲
    const darkTicks = mastery.tier === 0 ? 3 : (mastery.tier === 1 ? 5 : 8);
    const poiseBonus = mastery.tier >= 2 ? 20 : (mastery.tier >= 1 ? 10 : 0);
    const tickMult = mastery.tier >= 3 ? 1.35 : 1.0;

    this.player.cooldowns.e = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'e', duration: cfg.cooldown });

    const mult = this.player.getEffectiveAttackMult();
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
    let hitDummy = false;
    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= cfg.range + e.radius && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        hitAny = true;
        if (e.type === 'dummy') hitDummy = true;
        e.takeDamage(Math.round(cfg.initialDamage * mult), true, '#ff3838', (cfg.poiseDamage || 55) + poiseBonus);

        if (!e.isBoss || e.isPoiseBroken) {
          e.applyImpulse(Math.cos(aimAngle) * cfg.knockback, Math.sin(aimAngle) * cfg.knockback);
          e.stunTimer = Math.max(e.stunTimer, 0.75);
        }

        // 附加随熟练度成长的暗劲池
        e.buffs.push({
          type: 'darkForce',
          timer: cfg.darkForceDelay,
          ticks: darkTicks,
          interval: cfg.darkForceTickInterval,
          tickDamage: Math.round(cfg.darkForceTickDamage * mult * tickMult),
          poiseDamage: cfg.darkForcePoiseDamage || 6
        });
      }
    }

    if (hitAny) {
      this.player.gainSkillProficiency('e', hitDummy ? 12 : 16);
      globalEvents.emit('triggerHitstop', cfg.hitstop);
      globalEvents.emit('triggerScreenShake', cfg.screenShake);
    }
  }

  _castFlameBlast() {
    const cfg = SkillsConfig.r;
    if (!this._tryPayDouqi(cfg.douqiCost)) return;

    if (this.player.isMeditating) this.player.stopMeditating();
    const mastery = this.player.getSkillMastery('r');
    // 小成灼烧+1.5s，大成范围+40与击退+80，圆满伤害×1.25且普攻对灼烧目标追伤
    const range = cfg.range + (mastery.tier >= 2 ? 40 : 0);
    const knockback = cfg.knockback + (mastery.tier >= 2 ? 80 : 0);
    const burnDuration = cfg.burnDuration + (mastery.tier >= 1 ? 1.5 : 0);
    const dmgScale = mastery.tier >= 3 ? 1.25 : 1.0;

    this.player.cooldowns.r = cfg.cooldown;
    globalEvents.emit('skillCast', { skillId: 'r', duration: cfg.cooldown });

    const mult = this.player.getEffectiveAttackMult();
    const aimAngle = this.player.aimAngle;
    this._addEffect({
      type: 'cone',
      x: this.player.x,
      y: this.player.y,
      angle: aimAngle,
      range,
      arc: cfg.angleArc,
      color: cfg.effectColor,
      life: 0.32,
      maxLife: 0.32
    });

    let hitAny = false;
    let hitDummy = false;
    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= range + e.radius && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        hitAny = true;
        if (e.type === 'dummy') hitDummy = true;
        let rDmg = Math.round(cfg.damage * mult * dmgScale * (e.weakenedTimer > 0 ? 1.5 : 1.0));
        let rPoise = cfg.poiseDamage || 22;
        if (e.vacuumPullTimer > 0) {
          e.vacuumPullTimer = 0;
          rDmg = Math.round(rDmg * 1.45);
          rPoise += 35;
          globalEvents.emit('spawnDamageText', {
            x: e.x,
            y: e.y - 42,
            text: '吸吐对冲!! 威能暴涨',
            color: '#ffd32a',
            size: 19
          });
          globalEvents.emit('spawnEffect', {
            type: 'blast',
            x: e.x,
            y: e.y,
            radius: 105,
            color: '#00f0ff'
          });
        }
        e.takeDamage(rDmg, true, '#ff9f1a', rPoise);
        if (!e.isBoss || e.isPoiseBroken) {
          e.applyImpulse(Math.cos(angle) * knockback, Math.sin(angle) * knockback);
        }
        e.buffs.push({
          type: 'burn',
          timer: burnDuration,
          tickTimer: cfg.burnTickInterval || 1.0,
          interval: cfg.burnTickInterval || 1.0,
          tickDamage: Math.round(((cfg.burnTickDamage || 10) + (mastery.tier >= 3 ? 5 : 0)) * mult)
        });
      }
    }

    if (hitAny) {
      this.player.gainSkillProficiency('r', hitDummy ? 12 : 16);
      globalEvents.emit('triggerScreenShake', 8);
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
      ctx.globalAlpha = alpha * 0.48;

      ctx.beginPath();
      if (ef.type === 'blast') {
        ctx.arc(ef.x, ef.y, ef.radius * (1.8 - alpha * 0.8), 0, Math.PI * 2);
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
