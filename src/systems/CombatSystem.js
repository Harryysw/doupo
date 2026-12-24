import { globalEvents } from '../core/EventBus.js';
import { calculatePlayerAttackDamage } from './combat/DamageCalculator.js';

/**
 * 战斗判定与物理碰撞系统
 * 支持：普攻三连 / 蓄力重劈 / 弹反反震 / 暗劲叠层 / 可弹反追踪水球 / 柳席毒雾封区与吹火掌引燃
 */
export class CombatSystem {
  constructor() {
    this.projectiles = [];
    this.hazards = [];
    this.enemies = [];
    this.props = [];
    this.player = null;
    this.mapManager = null;

    this._bindEvents();
  }

  setContext(player, enemies, props = [], mapManager = null) {
    this.player = player;
    this.enemies = enemies;
    this.props = props;
    this.mapManager = mapManager;
  }

  clearProjectiles() {
    this.projectiles.length = 0;
    this.hazards.length = 0;
  }

  _bindEvents() {
    globalEvents.on('playerAttack', (data) => {
      this._handlePlayerAttack(data);
    });

    globalEvents.on('spawnProjectile', (data) => {
      this.projectiles.push({
        x: data.x,
        y: data.y,
        radius: data.radius || 5,
        speed: data.speed,
        damage: data.damage,
        color: data.color || '#20bf6b',
        angle: Math.atan2(data.targetY - data.y, data.targetX - data.x),
        life: data.life || 3.2,
        homing: !!data.homing,
        reflectable: !!data.reflectable,
        reflected: false,
        owner: data.owner || null
      });
    });

    globalEvents.on('spawnHazard', (data) => {
      this.hazards.push({
        type: data.type || 'poison_mist',
        x: data.x,
        y: data.y,
        radius: data.radius || 95,
        life: data.duration || 7.0,
        maxLife: data.duration || 7.0,
        tickTimer: 0.35,
        tickDamage: data.tickDamage || 9,
        owner: data.owner || null
      });
    });
  }

  /**
   * 吹火掌 [R] 以技破技：吹散并引燃扇形范围内的毒雾，反炸周围敌人！
   */
  ignitePoisonMists(x, y, angle, range, arc, mult = 1.0) {
    let ignitedCount = 0;
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      if (h.type !== 'poison_mist') continue;
      const dist = Math.hypot(h.x - x, h.y - y);
      const toAngle = Math.atan2(h.y - y, h.x - x);
      const diff = this._normalizeAngle(toAngle - angle);
      if (dist <= range + h.radius && Math.abs(diff) <= arc / 2 + 0.35) {
        ignitedCount++;
        this.hazards.splice(i, 1);

        globalEvents.emit('spawnEffect', {
          type: 'blast',
          x: h.x,
          y: h.y,
          radius: h.radius * 1.45,
          color: '#ff4757'
        });
        globalEvents.emit('triggerSlowMo', { duration: 0.12, scale: 0.3 });
        globalEvents.emit('triggerScreenShake', 14);
        globalEvents.emit('spawnDamageText', {
          x: h.x,
          y: h.y - 24,
          text: '吹火燃毒!! 烈焰反噬!',
          color: '#ff9f1a',
          size: 19
        });

        // 对毒雾爆炸范围内的所有敌人造成巨额火焰反噬伤害与强灼烧
        for (const e of this.enemies) {
          if (e.isDead) continue;
          const ed = Math.hypot(e.x - h.x, e.y - h.y);
          if (ed <= h.radius * 1.6 + e.radius) {
            const blastDmg = Math.round(58 * mult);
            e.takeDamage(blastDmg, true, '#ff4757', 42, true);
            globalEvents.emit('playSfx', 'fire');
            if (typeof e.addDarkForceMark === 'function') e.addDarkForceMark(2);
            e.buffs.push({
              type: 'burn',
              timer: 4.0,
              tickTimer: 0.8,
              interval: 0.8,
              tickDamage: Math.round(14 * mult)
            });
          }
        }
      }
    }
    return ignitedCount;
  }

  _handlePlayerAttack({ stepIndex, stepConfig, x, y, angle, isCharged = false, isParryCounter = false, isHeavy = false }) {
    let hitAny = false;
    let hitEnemyCount = 0;
    let hitDummy = false;
    const mult = this.player ? this.player.getEffectiveAttackMult() : 1.0;
    const isWieldingRuler = !!(this.player && this.player.hasHeavyRuler && this.player.heavyRulerMode === 'wield');
    const effRange = stepConfig.range + (isWieldingRuler && !isCharged && !isParryCounter ? 22 : 0);
    const rulerPoiseMult = (isWieldingRuler && !isCharged && !isParryCounter) ? 1.8 : 1.0;
    const finalDamage = Math.round(stepConfig.damage * mult);
    const heavyFlag = isHeavy || isCharged || isParryCounter || (isWieldingRuler && stepIndex === 2);

    // 1. 攻击敌人判定
    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;

      const dist = Math.hypot(enemy.x - x, enemy.y - y);
      const toEnemyAngle = Math.atan2(enemy.y - y, enemy.x - x);
      const angleDiff = this._normalizeAngle(toEnemyAngle - angle);

      if (dist <= effRange + enemy.radius && Math.abs(angleDiff) <= stepConfig.angleArc / 2) {
        hitAny = true;
        hitEnemyCount++;
        if (enemy.type === 'dummy') hitDummy = true;

        const critChance = this.player ? this.player.getSoulCritChance() : 0.05;
        const isBurnMasteryActive = !!(this.player && this.player.getSkillMastery('r').tier >= 3);
        const isTargetBurning = enemy.buffs.some((b) => b.type === 'burn');
        let isAmbush = false;
        if (enemy.type === 'liuxi' && !enemy.hasAttackedOnce && !enemy.ambushTriggered) {
          enemy.ambushTriggered = true;
          isAmbush = true;
          globalEvents.emit('triggerSlowMo', { duration: 0.12, scale: 0.3 });
          globalEvents.emit('spawnDamageText', {
            x: enemy.x,
            y: enemy.y - 44,
            text: '暗夜先手背刺!! ×2.0',
            color: '#ff4757',
            size: 18
          });
        }
        const calc = calculatePlayerAttackDamage({
          baseDamage: stepConfig.damage,
          attackMult: mult,
          critChance,
          isBurnMasteryActive,
          isTargetBurning,
          isWeakened: enemy.weakenedTimer > 0,
          isAmbush,
          basePoise: stepConfig.poiseDamage || 10,
          rulerPoiseMult
        });
        const isSoulCrit = calc.isSoulCrit;
        const dealtDmg = calc.damage;
        const dealtPoise = calc.poiseDamage;

        // 叠暗劲印记：普通命中 +1，蓄力/弹反反击 +2（供 [E] 八极崩引爆）
        if (typeof enemy.addDarkForceMark === 'function') {
          enemy.addDarkForceMark(isCharged || isParryCounter ? 2 : 1);
          if (enemy.darkForceMarks >= 6 && this.player && this.player.isSkillUnlocked('e')) {
            globalEvents.emit('yaolaoVoice', '暗劲已经叠满六重！贴身轰出【[E] 八极崩】一举震碎他的经脉！');
          }
        }

        enemy.takeDamage(
          dealtDmg,
          true,
          isAmbush ? '#ff4757' : (isParryCounter ? '#ffd32a' : (isSoulCrit ? '#c56cf0' : null)),
          dealtPoise,
          heavyFlag
        );
        if (isSoulCrit) {
          globalEvents.emit('spawnDamageText', {
            x: enemy.x,
            y: enemy.y - 34,
            text: '灵魂洞察!',
            color: '#c56cf0',
            size: 13
          });
        }

        if (!enemy.isBoss || enemy.isPoiseBroken) {
          enemy.applyImpulse(
            Math.cos(toEnemyAngle) * stepConfig.knockback,
            Math.sin(toEnemyAngle) * stepConfig.knockback
          );
        }
      }
    }

    // 2. 攻击可破坏木箱判定
    for (const prop of this.props) {
      if (prop.isDead || prop.propType !== 'crate') continue;

      const dist = Math.hypot(prop.x - x, prop.y - y);
      const toPropAngle = Math.atan2(prop.y - y, prop.x - x);
      const angleDiff = this._normalizeAngle(toPropAngle - angle);

      if (dist <= effRange + prop.radius && Math.abs(angleDiff) <= stepConfig.angleArc / 2) {
        hitAny = true;
        prop.takeDamage(finalDamage);
      }
    }

    if (hitAny) {
      globalEvents.emit('triggerHitstop', stepConfig.hitstop);
      globalEvents.emit('enemyHit', { heavy: Boolean(stepConfig.isHeavy || stepConfig.damageMultiplier >= 1.35) });
      globalEvents.emit('triggerScreenShake', stepConfig.screenShake);
      if (isCharged || isParryCounter) {
        globalEvents.emit('triggerSlowMo', { duration: 0.09, scale: 0.35 });
      }
      if (hitEnemyCount > 0 && this.player && stepConfig.douqiGain) {
        this.player.gainDouqi(hitDummy ? stepConfig.douqiGain * 1.8 : stepConfig.douqiGain);
      }
      if (hitDummy && this.player) {
        this.player.gainExp(3);
      }
    }

    globalEvents.emit('spawnEffect', {
      type: 'slash',
      x,
      y,
      angle,
      range: effRange,
      arc: stepConfig.angleArc,
      color: isParryCounter ? '#ffd32a' : (isCharged ? '#ff9f1a' : (isWieldingRuler ? '#ffa502' : (stepIndex === 2 ? '#ff9f1a' : '#f1f2f6')))
    });
  }

  update(dt) {
    // 靠近后山演武木桩时，额外回复斗气以便流畅连招练功
    if (this.player && !this.player.isDead) {
      for (const e of this.enemies) {
        if (!e.isDead && e.type === 'dummy') {
          const d = Math.hypot(this.player.x - e.x, this.player.y - e.y);
          if (d < 220) {
            this.player.gainDouqi(14 * dt);
          }
        }
      }
    }

    // 1. 更新地面危险区域（如柳席毒雾）
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        this.hazards.splice(i, 1);
        continue;
      }
      h.tickTimer -= dt;
      if (h.tickTimer <= 0) {
        h.tickTimer = 0.65;
        if (this.player && !this.player.isDead) {
          const d = Math.hypot(this.player.x - h.x, this.player.y - h.y);
          if (d <= h.radius + this.player.radius * 0.6) {
            this.player.takeDamage(h.tickDamage);
          }
        }
      }
    }

    // 2. 更新投射物（支持追踪水球与右键完美弹反反弹！）
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      if (p.homing && !p.reflected && this.player && !this.player.isDead) {
        const desired = Math.atan2(this.player.y - p.y, this.player.x - p.x);
        const diff = this._normalizeAngle(desired - p.angle);
        p.angle += Math.max(-2.2 * dt, Math.min(2.2 * dt, diff));
      }

      p.x += Math.cos(p.angle) * p.speed * dt;
      p.y += Math.sin(p.angle) * p.speed * dt;

      // 撞墙销毁
      if (this.mapManager && this.mapManager.isPointBlocked(p.x, p.y, p.radius)) {
        globalEvents.emit('spawnEffect', {
          type: 'blast',
          x: p.x,
          y: p.y,
          radius: 16,
          color: p.color,
          duration: 0.15
        });
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.reflected) {
        // 被弹反的投射物改为追踪并重创敌方（如反弹若琳水球直破水幕！）
        let hitTarget = false;
        for (const enemy of this.enemies) {
          if (enemy.isDead) continue;
          const dist = Math.hypot(enemy.x - p.x, enemy.y - p.y);
          if (dist < enemy.radius + p.radius + 6) {
            hitTarget = true;
            const mult = this.player ? this.player.getEffectiveAttackMult() : 1.0;
            enemy.takeDamage(Math.round(52 * mult), true, '#ffd32a', 95, true);
            globalEvents.emit('triggerSlowMo', { duration: 0.14, scale: 0.25 });
            globalEvents.emit('triggerScreenShake', 14);
            globalEvents.emit('spawnEffect', {
              type: 'blast',
              x: enemy.x,
              y: enemy.y,
              radius: 110,
              color: '#00f0ff'
            });
            globalEvents.emit('spawnDamageText', {
              x: enemy.x,
              y: enemy.y - 42,
              text: '水球反震 · 强破水幕!!',
              color: '#ffd32a',
              size: 19
            });
            break;
          }
        }
        if (hitTarget) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else if (this.player && !this.player.isDead) {
        const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
        if (dist < this.player.radius + p.radius + 2) {
          // 若在完美弹反窗口接住可弹反投射物 -> 直接反弹回去！
          if (p.reflectable && this.player.parryWindowTimer > 0) {
            p.reflected = true;
            p.life = 2.5;
            p.speed *= 1.9;
            p.color = '#ffd32a';
            p.angle = p.owner
              ? Math.atan2(p.owner.y - p.y, p.owner.x - p.x)
              : p.angle + Math.PI;
            this.player.parryWindowTimer = 0;
            this.player.parryCounterReadyTimer = 1.4;
            globalEvents.emit('playerParry');
            this.player.gainDouqi(30);
            globalEvents.emit('triggerSlowMo', { duration: 0.13, scale: 0.25 });
            globalEvents.emit('triggerScreenShake', 10);
            globalEvents.emit('spawnDamageText', {
              x: this.player.x,
              y: this.player.y - 30,
              text: '完美弹反 · 借力打力!!',
              color: '#ffd32a',
              size: 18
            });
            continue;
          }

          this.player.takeDamage(p.damage);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();

    // 1. 绘制地面毒雾封区
    for (const h of this.hazards) {
      const fade = Math.min(1, h.life / 1.0);
      ctx.globalAlpha = 0.28 * fade;
      ctx.fillStyle = '#8e44ad';
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.65 * fade;
      ctx.strokeStyle = '#2ed573';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#dfe4ea';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('毒雾 (可用[R]吹火掌引燃)', h.x, h.y + 4);
    }

    ctx.globalAlpha = 1;

    // 2. 绘制投射物
    for (const p of this.projectiles) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.radius > 6 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(p.angle) * 16, p.y - Math.sin(p.angle) * 16);
      ctx.stroke();

      ctx.fillStyle = p.reflectable ? p.color : '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      if (p.reflectable) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }
}
