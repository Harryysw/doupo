import { Entity } from './Entity.js';
import { SkillsConfig } from '../data/skills.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 主角实体 (萧炎)
 * 支持 8 向平滑移动、身法冲刺(无敌帧)、普攻 3 连击以及斗技释放与复苏重置
 */
export class Player extends Entity {
  constructor(x = 0, y = 0) {
    super(x, y, 16);
    this.color = '#ff4757';
    this.speed = 260;

    this.maxHp = 100;
    this.hp = 100;
    this.douqiTitle = '斗之气：三段';

    // 斗技解锁状态 (随剧情解锁)
    this.unlockedSkills = new Set(['attack', 'space']);

    // 冷却时间池
    this.cooldowns = {
      attack: 0,
      space: 0,
      q: 0,
      e: 0,
      r: 0
    };

    // 普攻 3 连击状态
    this.comboIndex = 0;
    this.comboResetTimer = 0;

    // 闪避状态
    this.isDashing = false;
    this.iFrameTimer = 0; // 无敌帧

    // 朝向
    this.aimAngle = 0;
  }

  unlockSkill(skillId) {
    this.unlockedSkills.add(skillId);
    globalEvents.emit('skillUnlocked', skillId);
  }

  isSkillUnlocked(skillId) {
    return this.unlockedSkills.has(skillId);
  }

  revive() {
    this.hp = this.maxHp;
    this.isDead = false;
    this.vx = 0;
    this.vy = 0;
    this.stunTimer = 0;
    this.iFrameTimer = 1.0; // 复活后赠送 1 秒无敌护体
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('spawnEffect', {
      type: 'blast',
      x: this.x,
      y: this.y,
      radius: 120,
      color: '#ffffff'
    });
  }

  update(dt, input) {
    if (this.isDead) return;

    // 1. 无敌帧与连招重置倒计时
    if (this.iFrameTimer > 0) this.iFrameTimer -= dt;
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboIndex = 0; // 超时重置连击段数
      }
    }

    // 2. CD 倒计时
    for (const key in this.cooldowns) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] -= dt;
      }
    }

    // 3. 计算朝向 (指向鼠标世界坐标)
    this.aimAngle = Math.atan2(input.mouse.worldY - this.y, input.mouse.worldX - this.x);

    // 4. 身法闪避 (Space)
    if (input.isJustPressed('Space') && this.isSkillUnlocked('space') && this.cooldowns.space <= 0) {
      this._performDash(input);
    }

    // 5. 常规平滑移动
    const { dx, dy } = input.getMovementVector();
    if (!this.isStunned()) {
      if (dx !== 0 || dy !== 0) {
        this.vx += (dx * this.speed - this.vx) * 12 * dt;
        this.vy += (dy * this.speed - this.vy) * 12 * dt;
      }
    }

    // 更新基础物理位移
    this.updatePhysics(dt);

    // 6. 攻击与技能监听
    if (input.mouse.leftJustPressed && this.cooldowns.attack <= 0) {
      this._performBasicAttack();
    }
  }

  _performDash(input) {
    const cfg = SkillsConfig.space;
    this.cooldowns.space = cfg.cooldown;
    this.iFrameTimer = cfg.iFrameDuration;

    let { dx, dy } = input.getMovementVector();
    if (dx === 0 && dy === 0) {
      dx = Math.cos(this.aimAngle);
      dy = Math.sin(this.aimAngle);
    }

    this.vx = dx * cfg.dashDistance;
    this.vy = dy * cfg.dashDistance;

    globalEvents.emit('skillCast', { skillId: 'space', duration: cfg.cooldown });
    globalEvents.emit('spawnEffect', {
      type: 'dashTrail',
      x: this.x,
      y: this.y,
      angle: Math.atan2(dy, dx),
      color: 'rgba(255, 71, 87, 0.6)'
    });
  }

  _performBasicAttack() {
    const cfg = SkillsConfig.attack;
    const step = cfg.steps[this.comboIndex];
    this.cooldowns.attack = cfg.cooldown;

    // 派发战斗判定事件给 CombatSystem
    globalEvents.emit('playerAttack', {
      stepIndex: this.comboIndex,
      stepConfig: step,
      x: this.x,
      y: this.y,
      angle: this.aimAngle
    });

    // 步进连招
    this.comboIndex = (this.comboIndex + 1) % cfg.comboCount;
    this.comboResetTimer = 0.8; // 0.8秒内可衔接下一段
  }

  takeDamage(amount) {
    if (this.isDead) return;

    if (this.iFrameTimer > 0) {
      globalEvents.emit('spawnDamageText', { x: this.x, y: this.y - 15, text: '闪避!', color: '#70a1ff' });
      return;
    }

    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashTimer = 0.1;
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('spawnDamageText', { x: this.x, y: this.y - 15, text: `-${amount}`, color: '#ff4757' });

    if (this.hp <= 0) {
      this.isDead = true;
      globalEvents.emit('playerDied');
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 闪避无敌残影效果
    if (this.iFrameTimer > 0) {
      ctx.globalAlpha = 0.6;
    }

    // 身体红圆
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // 瞄准方向指针
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + Math.cos(this.aimAngle) * (this.radius + 12), this.y + Math.sin(this.aimAngle) * (this.radius + 12));
    ctx.stroke();

    ctx.restore();
  }
}
