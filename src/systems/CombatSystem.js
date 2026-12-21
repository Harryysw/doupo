import { globalEvents } from '../core/EventBus.js';

/**
 * 战斗判定与物理碰撞系统
 * 负责扇形/圆形攻击判定盒计算、物理推力传递、投射物飞行、物件破坏与伤害分发
 */
export class CombatSystem {
  constructor() {
    this.projectiles = [];
    this.enemies = [];
    this.props = [];
    this.player = null;

    this._bindEvents();
  }

  setContext(player, enemies, props = []) {
    this.player = player;
    this.enemies = enemies;
    this.props = props;
  }

  _bindEvents() {
    // 监听主角普攻连击事件
    globalEvents.on('playerAttack', (data) => {
      this._handlePlayerAttack(data);
    });

    // 监听敌人远程投射物产生
    globalEvents.on('spawnProjectile', (data) => {
      this.projectiles.push({
        x: data.x,
        y: data.y,
        radius: 4,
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

    // 1. 攻击敌人判定
    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;

      const dist = Math.hypot(enemy.x - x, enemy.y - y);
      const toEnemyAngle = Math.atan2(enemy.y - y, enemy.x - x);
      const angleDiff = this._normalizeAngle(toEnemyAngle - angle);

      if (dist <= stepConfig.range + enemy.radius && Math.abs(angleDiff) <= stepConfig.angleArc / 2) {
        hitAny = true;
        enemy.takeDamage(stepConfig.damage);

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
        prop.takeDamage(stepConfig.damage);
      }
    }

    if (hitAny) {
      globalEvents.emit('triggerHitstop', stepConfig.hitstop);
      globalEvents.emit('triggerScreenShake', stepConfig.screenShake);
    }

    // 播放近战挥砍刀光特效
    globalEvents.emit('spawnEffect', {
      type: 'slash',
      x,
      y,
      angle,
      range: stepConfig.range,
      arc: stepConfig.angleArc,
      color: stepIndex === 2 ? '#ff9f1a' : '#ffffff'
    });
  }

  update(dt) {
    // 更新投射物并检测与主角的碰撞
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += Math.cos(p.angle) * p.speed * dt;
      p.y += Math.sin(p.angle) * p.speed * dt;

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
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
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
