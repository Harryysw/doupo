import { Enemy } from './Enemy.js';
import { EnemiesConfig } from '../data/enemies.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 关底 Boss 实体类 (加列怒)
 * 拥有霸体韧性槽 (Poise)、技能前摇蓄力预警圈与破韧瘫痪机制
 */
export class Boss extends Enemy {
  constructor(x, y, configType = 'jialienu') {
    super(x, y, configType);
    const cfg = EnemiesConfig[configType];

    this.isBoss = true;
    this.maxPoise = cfg.maxPoise || 180;
    this.poise = this.maxPoise;
    this.isPoiseBroken = false;
    this.poiseRecoveryTimer = 0;

    // Boss 技能蓄力预警
    this.smashCooldown = 5.0;
    this.smashTimer = 2.0;
    this.isSmashWarning = false;
    this.warningDuration = 0.8;
    this.warningTimer = 0;
    this.smashRadius = 120;

    globalEvents.emit('bossSpawned', {
      name: this.name,
      hp: this.hp,
      maxHp: this.maxHp,
      poise: this.poise,
      maxPoise: this.maxPoise
    });
  }

  update(dt, player) {
    if (this.isDead) return;

    // 1. 霸体恢复逻辑
    if (this.isPoiseBroken) {
      this.poiseRecoveryTimer -= dt;
      if (this.poiseRecoveryTimer <= 0) {
        this.isPoiseBroken = false;
        this.poise = this.maxPoise;
        globalEvents.emit('bossPoiseChanged', { poise: this.poise, maxPoise: this.maxPoise });
      }
    }

    // 2. 蓄力前摇状态
    if (this.isSmashWarning) {
      this.warningTimer -= dt;
      if (this.warningTimer <= 0) {
        this._executeSmash(player);
      }
      this.updatePhysics(dt);
      return;
    }

    // 3. 技能冷却与施放
    if (!this.isPoiseBroken && player && !player.isDead) {
      this.smashTimer -= dt;
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      if (this.smashTimer <= 0 && dist < 140) {
        this._startSmashWarning();
        return;
      }
    }

    super.update(dt, player);
  }

  _startSmashWarning() {
    this.isSmashWarning = true;
    this.warningTimer = this.warningDuration;
    this.vx = 0;
    this.vy = 0;
  }

  _executeSmash(player) {
    this.isSmashWarning = false;
    this.smashTimer = this.smashCooldown;

    // 震屏与地面冲击波
    globalEvents.emit('triggerScreenShake', 20);
    globalEvents.emit('spawnEffect', {
      type: 'smashShockwave',
      x: this.x,
      y: this.y,
      radius: this.smashRadius,
      color: '#ff3838'
    });

    // 伤害判定
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    if (dist < this.smashRadius + player.radius) {
      player.takeDamage(this.damage * 1.6);
      const angle = Math.atan2(player.y - this.y, player.x - this.x);
      player.applyImpulse(Math.cos(angle) * 800, Math.sin(angle) * 800);
    }
  }

  takeDamage(amount, canStun = true, customTextColor = null) {
    if (this.isDead) return;

    // 如果处于破韧瘫痪状态，受到 1.4 倍易伤
    const actualDamage = this.isPoiseBroken ? Math.round(amount * 1.4) : amount;
    this.hp = Math.max(0, this.hp - actualDamage);
    this.hitFlashTimer = 0.1;

    // 韧性条扣除
    if (!this.isPoiseBroken) {
      this.poise = Math.max(0, this.poise - amount * 0.7);
      if (this.poise <= 0) {
        this.isPoiseBroken = true;
        this.stunTimer = 3.0; // 破韧大硬直瘫痪 3 秒
        this.poiseRecoveryTimer = 4.5;
        this.isSmashWarning = false;
        globalEvents.emit('triggerScreenShake', 14);
        globalEvents.emit('spawnDamageText', { x: this.x, y: this.y - 30, text: '霸体击碎!', color: '#ff4757', size: 26 });
      }
    }

    globalEvents.emit('bossHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('bossPoiseChanged', { poise: this.poise, maxPoise: this.maxPoise });

    const textX = this.x + (Math.random() * 30 - 15);
    const textY = this.y - this.radius - 12;
    globalEvents.emit('spawnDamageText', {
      x: textX,
      y: textY,
      text: `-${actualDamage}`,
      color: customTextColor || (this.isPoiseBroken ? '#ff3838' : '#ffa502'),
      size: this.isPoiseBroken ? 26 : 20
    });

    if (this.hp <= 0) {
      this.isDead = true;
      globalEvents.emit('bossDied', this);
      globalEvents.emit('enemyDied', this);
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 1. 蓄力预警红圈
    if (this.isSmashWarning) {
      const progress = 1 - (this.warningTimer / this.warningDuration);
      ctx.strokeStyle = 'rgba(255, 56, 56, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.smashRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 56, 56, 0.25)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.smashRadius * progress, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Boss 本体 (深红大方块，破韧时闪蓝光)
    let bodyColor = this.color;
    if (this.isPoiseBroken) {
      bodyColor = '#3742fa'; // 破韧瘫痪状态
    }
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : bodyColor;
    ctx.fillRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);

    // 霸体光环护盾
    if (!this.isPoiseBroken) {
      ctx.strokeStyle = 'rgba(255, 165, 2, 0.6)';
      ctx.lineWidth = 3;
      ctx.strokeRect(this.x - this.radius - 3, this.y - this.radius - 3, (this.radius + 3) * 2, (this.radius + 3) * 2);
    }

    ctx.restore();
  }
}
