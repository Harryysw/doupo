import { Entity } from './Entity.js';
import { EnemiesConfig } from '../data/enemies.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 敌人实体类
 * 支持不同兵种 AI (木桩、追击近战、远程拉扯风筝、精英冲锋)
 */
export class Enemy extends Entity {
  constructor(x, y, configType = 'student') {
    const cfg = EnemiesConfig[configType] || EnemiesConfig.student;
    super(x, y, cfg.size || 16);

    this.type = configType;
    this.name = cfg.name;
    this.maxHp = cfg.maxHp;
    this.hp = cfg.maxHp;
    this.speed = cfg.speed;
    this.color = cfg.color;
    this.damage = cfg.damage || 10;
    this.attackRange = cfg.attackRange || 40;
    this.attackCooldown = cfg.attackCooldown || 1.5;
    this.attackTimer = 0;
    this.canMove = cfg.canMove !== false;
    this.isElite = !!cfg.isElite;

    // 远程弓弩手特有
    this.keepDistance = cfg.keepDistance || 0;
    this.aimingTimer = 0;

    // 精英怪木石拳特有
    this.specialCooldown = cfg.specialCooldown || 0;
    this.specialTimer = 0;
    this.isCharging = false;
    this.chargeDir = { x: 0, y: 0 };

    // 持续状态
    this.buffs = [];
  }

  update(dt, player) {
    if (this.isDead) return;

    // 1. 状态效果结算 (灼烧、暗劲)
    this._updateBuffs(dt);

    // 2. 硬直衰减
    if (this.isStunned()) {
      this.updatePhysics(dt);
      return;
    }

    if (this.attackTimer > 0) this.attackTimer -= dt;
    if (this.specialTimer > 0) this.specialTimer -= dt;

    // 3. AI 行为树
    if (this.canMove && player && !player.isDead) {
      this._updateAI(dt, player);
    }

    this.updatePhysics(dt);
  }

  _updateAI(dt, player) {
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    const angle = Math.atan2(player.y - this.y, player.x - this.x);

    // 精英怪萧宁：木石拳冲锋
    if (this.type === 'xiaoning') {
      if (this.isCharging) {
        this.vx = this.chargeDir.x * 450;
        this.vy = this.chargeDir.y * 450;
        // 冲撞伤害判定
        if (dist < this.radius + player.radius) {
          player.takeDamage(this.damage * 1.5);
          this.isCharging = false;
        }
        return;
      }

      if (dist < 180 && this.specialTimer <= 0) {
        // 开启蓄力警示
        this.specialTimer = this.specialCooldown;
        this.isCharging = true;
        this.chargeDir = { x: Math.cos(angle), y: Math.sin(angle) };
        setTimeout(() => { this.isCharging = false; }, 400); // 冲锋0.4秒
        return;
      }
    }

    // 远程弩手：保持距离与射击
    if (this.type === 'archer') {
      if (dist < this.keepDistance) {
        // 过于接近，后撤
        this.vx -= Math.cos(angle) * this.speed * dt * 8;
        this.vy -= Math.sin(angle) * this.speed * dt * 8;
      } else if (dist > this.keepDistance + 60) {
        // 过于遥远，靠近
        this.vx += Math.cos(angle) * this.speed * dt * 8;
        this.vy += Math.sin(angle) * this.speed * dt * 8;
      }

      // 射击逻辑
      if (this.attackTimer <= 0 && dist < this.attackRange) {
        this.attackTimer = this.attackCooldown;
        globalEvents.emit('spawnProjectile', {
          x: this.x,
          y: this.y,
          targetX: player.x,
          targetY: player.y,
          speed: 400,
          damage: this.damage,
          color: '#20bf6b'
        });
      }
      return;
    }

    // 常规近战追击
    if (dist > this.attackRange) {
      this.vx += Math.cos(angle) * this.speed * dt * 10;
      this.vy += Math.sin(angle) * this.speed * dt * 10;
    } else {
      // 达到攻击距离
      if (this.attackTimer <= 0) {
        this.attackTimer = this.attackCooldown;
        player.takeDamage(this.damage);
      }
    }
  }

  _updateBuffs(dt) {
    for (let i = this.buffs.length - 1; i >= 0; i--) {
      const b = this.buffs[i];
      b.timer -= dt;

      // 暗劲连续引爆
      if (b.type === 'darkForce' && b.timer <= 0) {
        if (b.ticks > 0) {
          b.ticks--;
          b.timer = b.interval || 0.08;
          this.takeDamage(b.tickDamage || 20, false, '#ffffff');
          this.hitFlashTimer = 0.08;
          if (b.ticks === 0) {
            globalEvents.emit('triggerScreenShake', 8);
          }
        } else {
          this.buffs.splice(i, 1);
        }
      }

      // 灼烧持续掉血
      if (b.type === 'burn' && b.timer <= 0) {
        this.buffs.splice(i, 1);
      }
    }
  }

  takeDamage(amount, canStun = true, customTextColor = null) {
    if (this.isDead) return;

    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashTimer = 0.1;
    if (canStun && this.type !== 'dummy') {
      this.stunTimer = 0.3;
    }

    const textX = this.x + (Math.random() * 24 - 12);
    const textY = this.y - this.radius - 8;
    globalEvents.emit('spawnDamageText', {
      x: textX,
      y: textY,
      text: `-${amount}`,
      color: customTextColor || (this.isElite ? '#ff3838' : '#ffa502'),
      size: this.isElite ? 22 : 16
    });

    if (this.hp <= 0) {
      this.isDead = true;
      globalEvents.emit('enemyDied', this);
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 敌人本体方块
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.color;
    ctx.fillRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);

    // 头顶小血条 (木桩不显示)
    if (this.type !== 'dummy') {
      const barW = this.radius * 2.2;
      const barH = 4;
      const barX = this.x - barW / 2;
      const barY = this.y - this.radius - 8;

      ctx.fillStyle = '#2f3542';
      ctx.fillRect(barX, barY, barW, barH);

      const hpRatio = Math.max(0, this.hp / this.maxHp);
      ctx.fillStyle = this.isElite ? '#ff4757' : '#2ed573';
      ctx.fillRect(barX, barY, barW * hpRatio, barH);
    }

    ctx.restore();
  }
}
