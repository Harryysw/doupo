import { globalEvents } from '../core/EventBus.js';

/**
 * 战斗判定与物理碰撞系统
 * 负责普攻扇形判定、境界攻击倍率（含经脉暗伤修正）、斗气回复、削韧传递、投射物撞墙检测与后山木桩练功光环
 */
export class CombatSystem {
  constructor() {
    this.projectiles = [];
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
  }

  _bindEvents() {
    globalEvents.on('playerAttack', (data) => {
      this._handlePlayerAttack(data);
    });

    globalEvents.on('spawnProjectile', (data) => {
      this.projectiles.push({
        x: data.x,
        y: data.y,
        radius: 5,
        speed: data.speed,
        damage: data.damage,
        color: data.color || '#20bf6b',
        angle: Math.atan2(data.targetY - data.y, data.targetX - data.x),
        life: 3.0
      });
    });
  }

  _handlePlayerAttack({ stepIndex, stepConfig, x, y, angle }) {
    let hitAny = false;
    let hitEnemyCount = 0;
    let hitDummy = false;
    const mult = this.player ? this.player.getEffectiveAttackMult() : 1.0;
    const isWieldingRuler = !!(this.player && this.player.hasHeavyRuler && this.player.heavyRulerMode === 'wield');
    const effRange = stepConfig.range + (isWieldingRuler ? 22 : 0);
    const rulerPoiseMult = isWieldingRuler ? 1.8 : 1.0;
    const finalDamage = Math.round(stepConfig.damage * mult);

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
        const isSoulCrit = Math.random() < critChance;
        let dealtDmg = isSoulCrit ? Math.round(finalDamage * 1.35) : finalDamage;

        // 吹火掌圆满特性：对处于灼烧状态的敌人普攻附带 +25% 火焰追伤
        if (this.player && this.player.getSkillMastery('r').tier >= 3 && enemy.buffs.some((b) => b.type === 'burn')) {
          dealtDmg = Math.round(dealtDmg * 1.25);
        }

        // 萧宁【增气散反噬】期间承受 1.5 倍易伤
        if (enemy.weakenedTimer > 0) {
          dealtDmg = Math.round(dealtDmg * 1.5);
        }
        // 柳席【暗夜先手背刺】：尚未出招前首击触发 2.0 倍暗杀暴击
        let isAmbush = false;
        if (enemy.type === 'liuxi' && !enemy.hasAttackedOnce && !enemy.ambushTriggered) {
          enemy.ambushTriggered = true;
          isAmbush = true;
          dealtDmg = Math.round(dealtDmg * 2.0);
          globalEvents.emit('spawnDamageText', {
            x: enemy.x,
            y: enemy.y - 44,
            text: '暗夜先手背刺!! ×2.0',
            color: '#ff4757',
            size: 18
          });
        }

        const basePoise = Math.round((stepConfig.poiseDamage || 10) * rulerPoiseMult);
        const dealtPoise = isSoulCrit ? Math.round(basePoise * 1.3) : basePoise;
        enemy.takeDamage(dealtDmg, true, isAmbush ? '#ff4757' : (isSoulCrit ? '#c56cf0' : null), dealtPoise);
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

      if (dist <= stepConfig.range + prop.radius && Math.abs(angleDiff) <= stepConfig.angleArc / 2) {
        hitAny = true;
        prop.takeDamage(finalDamage);
      }
    }

    if (hitAny) {
      globalEvents.emit('triggerHitstop', stepConfig.hitstop);
      globalEvents.emit('triggerScreenShake', stepConfig.screenShake);
      if (hitEnemyCount > 0 && this.player && stepConfig.douqiGain) {
        this.player.gainDouqi(hitDummy ? stepConfig.douqiGain * 1.8 : stepConfig.douqiGain);
      }
      if (hitDummy && this.player) {
        this.player.gainExp(3);
      }
    }

    // 播放近战挥砍刀光/拳风特效
    globalEvents.emit('spawnEffect', {
      type: 'slash',
      x,
      y,
      angle,
      range: effRange,
      arc: stepConfig.angleArc,
      color: isWieldingRuler ? '#ffa502' : (stepIndex === 2 ? '#ff9f1a' : '#f1f2f6')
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

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += Math.cos(p.angle) * p.speed * dt;
      p.y += Math.sin(p.angle) * p.speed * dt;

      // 撞墙销毁
      if (this.mapManager && this.mapManager.isPointBlocked(p.x, p.y, p.radius)) {
        globalEvents.emit('spawnEffect', {
          type: 'blast',
          x: p.x,
          y: p.y,
          radius: 14,
          color: p.color,
          duration: 0.15
        });
        this.projectiles.splice(i, 1);
        continue;
      }

      // 击中主角判定
      if (this.player && !this.player.isDead) {
        const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
        if (dist < this.player.radius + p.radius) {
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
    for (const p of this.projectiles) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(p.angle) * 14, p.y - Math.sin(p.angle) * 14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 0.7, 0, Math.PI * 2);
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
