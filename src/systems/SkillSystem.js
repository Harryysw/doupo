import { SkillsConfig } from '../data/skills.config.js';
import { globalEvents } from '../core/EventBus.js';
import { calculateSkillDamage } from './combat/DamageCalculator.js';

/**
 * 斗技系统 (含四阶熟练度质变 + 吸吐对冲组合技 + 八极崩暗劲叠层引爆 + 吹火掌引燃毒雾)
 */
export class SkillSystem {
  constructor() {
    this.player = null;
    this.enemies = [];
    this.combatSystem = null;
    this.effects = [];
  }

  setContext(player, enemies, combatSystem = null) {
    this.player = player;
    this.enemies = enemies;
    this.combatSystem = combatSystem;
  }

  clearEffects() {
    this.effects.length = 0;
  }

  update(dt, input) {
    if (!this.player || this.player.isDead) return;

    if (input.isActionJustPressed('skillQ') && this.player.isSkillUnlocked('q') && this.player.cooldowns.q <= 0) {
      this._castVacuumPalm();
    }

    if (input.isActionJustPressed('skillE') && this.player.isSkillUnlocked('e') && this.player.cooldowns.e <= 0) {
      this._castOctaneBlast();
    }

    if (input.isActionJustPressed('skillR') && this.player.isSkillUnlocked('r') && this.player.cooldowns.r <= 0) {
      this._castFlameBlast();
    }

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
    const douqiCost = Math.max(8, cfg.douqiCost - (mastery.tier >= 1 ? 4 : 0));
    if (!this._tryPayDouqi(douqiCost)) return;

    if (this.player.isMeditating) this.player.stopMeditating();
    this.player.cooldowns.q = cfg.cooldown;
    if (typeof this.player.playSkillAnimation === 'function') {
      this.player.playSkillAnimation('skill_q', 0.38);
    }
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
        e.vacuumPullTimer = 2.2;
        if (typeof e.addDarkForceMark === 'function') e.addDarkForceMark(1);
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
        const qCalc = calculateSkillDamage({
          baseDamage: cfg.damage,
          attackMult: mult,
          isWeakened: e.weakenedTimer > 0,
          basePoise: cfg.poiseDamage || 12
        });
        e.takeDamage(qCalc.damage, false, '#00f0ff', qCalc.poiseDamage, true);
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
    const baseDarkTicks = mastery.tier === 0 ? 3 : (mastery.tier === 1 ? 5 : 8);
    const poiseBonus = mastery.tier >= 2 ? 20 : (mastery.tier >= 1 ? 10 : 0);
    const tickMult = mastery.tier >= 3 ? 1.35 : 1.0;

    this.player.cooldowns.e = cfg.cooldown;
    if (typeof this.player.playSkillAnimation === 'function') {
      this.player.playSkillAnimation('skill_e', 0.42);
    }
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
    let maxDetonatedMarks = 0;

    for (const e of this.enemies) {
      if (e.isDead) continue;
      const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      const angleDiff = this._normalizeAngle(angle - aimAngle);

      if (dist <= cfg.range + e.radius && Math.abs(angleDiff) <= cfg.angleArc / 2) {
        hitAny = true;
        if (e.type === 'dummy') hitDummy = true;

        // 消费敌人身上叠加的暗劲印记（每层 +18% 爆发伤、+14 破韧、+1 重暗劲）
        const marks = e.darkForceMarks || 0;
        e.darkForceMarks = 0;
        maxDetonatedMarks = Math.max(maxDetonatedMarks, marks);

        const eCalc = calculateSkillDamage({
          baseDamage: cfg.initialDamage,
          attackMult: mult,
          darkForceMarks: marks,
          isWeakened: e.weakenedTimer > 0,
          basePoise: cfg.poiseDamage || 55,
          poiseBonus
        });
        const initDmg = eCalc.damage;
        const totalPoise = eCalc.poiseDamage;

        if (marks >= 4) {
          globalEvents.emit('spawnDamageText', {
            x: e.x,
            y: e.y - 46,
            text: `八极崩·${marks}重暗劲全爆!!`,
            color: '#ff3838',
            size: 20
          });
          globalEvents.emit('spawnEffect', {
            type: 'blast',
            x: e.x,
            y: e.y,
            radius: 120,
            color: '#ff3838'
          });
        } else if (marks > 0) {
          globalEvents.emit('spawnDamageText', {
            x: e.x,
            y: e.y - 40,
            text: `引爆 ${marks} 层暗劲!`,
            color: '#ffa502',
            size: 16
          });
        }

        e.takeDamage(initDmg, true, '#ff3838', totalPoise, true);

        if (!e.isBoss || e.isPoiseBroken) {
          e.applyImpulse(Math.cos(aimAngle) * cfg.knockback, Math.sin(aimAngle) * cfg.knockback);
          e.stunTimer = Math.max(e.stunTimer, 0.75 + marks * 0.08);
        }

        e.buffs.push({
          type: 'darkForce',
          timer: cfg.darkForceDelay,
          ticks: Math.min(8, baseDarkTicks + marks),
          interval: cfg.darkForceTickInterval,
          tickDamage: Math.round(cfg.darkForceTickDamage * mult * tickMult),
          poiseDamage: cfg.darkForcePoiseDamage || 6
        });
      }
    }

    if (hitAny) {
      this.player.gainSkillProficiency('e', hitDummy ? 12 : 16);
      globalEvents.emit('triggerHitstop', cfg.hitstop + (maxDetonatedMarks >= 4 ? 3 : 0));
      globalEvents.emit('triggerScreenShake', cfg.screenShake + (maxDetonatedMarks >= 4 ? 5 : 0));
      if (maxDetonatedMarks >= 4) {
        globalEvents.emit('triggerSlowMo', { duration: 0.14, scale: 0.25 });
      }
    }
  }

  _castFlameBlast() {
    const cfg = SkillsConfig.r;
    if (!this._tryPayDouqi(cfg.douqiCost)) return;

    if (this.player.isMeditating) this.player.stopMeditating();
    if (typeof this.player.playSkillAnimation === 'function') {
      this.player.playSkillAnimation('skill_r', 0.40);
    }
    const mastery = this.player.getSkillMastery('r');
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

    // 以技破技：吹火掌可直接引燃并吹散扇形范围内的毒雾！
    if (this.combatSystem && typeof this.combatSystem.ignitePoisonMists === 'function') {
      this.combatSystem.ignitePoisonMists(this.player.x, this.player.y, aimAngle, range, cfg.angleArc, mult);
    }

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
        const isVacuumCombo = e.vacuumPullTimer > 0;
        const rCalc = calculateSkillDamage({
          baseDamage: cfg.damage,
          attackMult: mult,
          skillScale: dmgScale,
          isWeakened: e.weakenedTimer > 0,
          isVacuumCombo,
          basePoise: cfg.poiseDamage || 22
        });
        const rDmg = rCalc.damage;
        const rPoise = rCalc.poiseDamage;
        if (isVacuumCombo) {
          e.vacuumPullTimer = 0;
          if (typeof e.addDarkForceMark === 'function') e.addDarkForceMark(2);
          globalEvents.emit('triggerSlowMo', { duration: 0.11, scale: 0.32 });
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
        e.takeDamage(rDmg, true, '#ff9f1a', rPoise, true);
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
