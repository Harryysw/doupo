import { Entity } from './Entity.js';
import { SkillsConfig } from '../data/skills.config.js';
import { RealmsConfig } from '../data/realms.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 主角实体 (萧炎)
 * 支持 8 向平滑移动、输入缓冲、普攻微前踏 3 连击、斗气资源循环、境界真实属性成长与极限闪避
 */
export class Player extends Entity {
  constructor(x = 0, y = 0) {
    super(x, y, 16);
    this.color = '#ff4757';

    // 境界属性
    this.realmId = 'qi_3';
    this.bonusMaxHp = 0;
    const realm = RealmsConfig.qi_3;
    this.douqiTitle = realm.title;
    this.maxHp = realm.maxHp;
    this.hp = this.maxHp;
    this.attackMult = realm.attackMult;
    this.speed = realm.speed;
    this.douqiRegen = realm.douqiRegen;

    // 斗气能量槽 (0 ~ 100)
    this.maxDouqi = 100;
    this.douqi = 100;

    // 灵魂力量 (用于炼药控火加成、战斗灵魂洞察暴击及后续灵魂斗技)
    this.bonusMaxSoul = 0;
    this.maxSoul = realm.soulMax || 40;
    this.soul = this.maxSoul;
    this.soulRegen = realm.soulRegen || 3;
    this.soulTier = realm.soulTier || '凡境初期';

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

    // 输入缓冲 (Input Buffering，提升连招与闪避跟手度)
    this.attackBufferTimer = 0;
    this.dashBufferTimer = 0;

    // 普攻 3 连击状态
    this.comboIndex = 0;
    this.comboResetTimer = 0;

    // 闪避与无敌帧状态
    this.iFrameTimer = 0;
    this.perfectDodgeTriggered = false;

    // 朝向与奔跑状态
    this.aimAngle = 0;
    this.isSprinting = false;
    this.sprintMultiplier = 1.48;
  }

  setRealm(realmId, healFull = true) {
    const realm = RealmsConfig[realmId];
    if (!realm) return;

    this.realmId = realmId;
    this.douqiTitle = realm.title;
    this.maxHp = realm.maxHp + this.bonusMaxHp;
    this.attackMult = realm.attackMult;
    this.speed = realm.speed;
    this.douqiRegen = realm.douqiRegen;
    this.maxSoul = (realm.soulMax || 40) + this.bonusMaxSoul;
    this.soulRegen = realm.soulRegen || 3;
    this.soulTier = realm.soulTier || '凡境初期';

    if (healFull) {
      this.hp = this.maxHp;
      this.douqi = this.maxDouqi;
      this.soul = this.maxSoul;
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
      this.soul = Math.min(this.soul, this.maxSoul);
    }

    globalEvents.emit('douqiTitleChanged', this.douqiTitle);
    globalEvents.emit('soulTierChanged', this.soulTier);
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
    globalEvents.emit('spawnEffect', {
      type: 'blast',
      x: this.x,
      y: this.y,
      radius: 130,
      color: '#ffa502'
    });
  }

  addBonusMaxHp(amount) {
    this.bonusMaxHp += amount;
    this.maxHp += amount;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
  }

  addBonusMaxSoul(amount) {
    this.bonusMaxSoul += amount;
    this.maxSoul += amount;
    this.soul = Math.min(this.maxSoul, this.soul + amount);
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
  }

  gainSoul(amount) {
    if (amount <= 0) return;
    this.soul = Math.min(this.maxSoul, this.soul + amount);
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
  }

  consumeSoul(cost) {
    if (this.soul < cost) return false;
    this.soul = Math.max(0, this.soul - cost);
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
    return true;
  }

  /** 灵魂洞察暴击率：灵魂力越高，看破敌方破绽概率越高 (5% ~ 35%) */
  getSoulCritChance() {
    return Math.min(0.35, 0.05 + Math.max(0, this.maxSoul - 40) * 0.0025);
  }

  /** 炼药控火最佳温区增宽百分比 (0% ~ +14%) */
  getAlchemyZoneBonus() {
    return Math.min(14, Math.max(0, Math.floor((this.maxSoul - 40) / 10) * 2));
  }

  gainDouqi(amount) {
    if (amount <= 0) return;
    this.douqi = Math.min(this.maxDouqi, this.douqi + amount);
    globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
  }

  consumeDouqi(cost) {
    if (this.douqi < cost) return false;
    this.douqi = Math.max(0, this.douqi - cost);
    globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
    return true;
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
    this.douqi = this.maxDouqi;
    this.soul = this.maxSoul;
    this.isDead = false;
    this.vx = 0;
    this.vy = 0;
    this.stunTimer = 0;
    this.iFrameTimer = 1.2; // 复活后赠送 1.2 秒无敌护体
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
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

    // 1. 无敌帧、缓冲与连招重置倒计时
    if (this.iFrameTimer > 0) {
      this.iFrameTimer -= dt;
      if (this.iFrameTimer <= 0) this.perfectDodgeTriggered = false;
    }
    if (this.attackBufferTimer > 0) this.attackBufferTimer -= dt;
    if (this.dashBufferTimer > 0) this.dashBufferTimer -= dt;

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboIndex = 0;
      }
    }

    // 2. 斗气与灵魂力自然回复
    if (this.douqi < this.maxDouqi) {
      this.douqi = Math.min(this.maxDouqi, this.douqi + this.douqiRegen * dt);
      globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
    }
    if (this.soul < this.maxSoul) {
      this.soul = Math.min(this.maxSoul, this.soul + this.soulRegen * dt);
      globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
    }

    // 3. CD 倒计时
    for (const key in this.cooldowns) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
      }
    }

    // 4. 实时计算朝向 (指向鼠标世界坐标)
    input.refreshMouseWorld();
    this.aimAngle = Math.atan2(input.mouse.worldY - this.y, input.mouse.worldX - this.x);

    // 5. 收集输入缓冲
    if (input.isActionJustPressed('dash')) {
      this.dashBufferTimer = 0.15;
    }
    if (input.mouse.leftJustPressed) {
      this.attackBufferTimer = 0.15;
    }

    // 6. 身法闪避 (Space，支持缓冲)
    if (this.dashBufferTimer > 0 && this.isSkillUnlocked('space') && this.cooldowns.space <= 0) {
      this.dashBufferTimer = 0;
      this._performDash(input);
    }

    // 7. 常规平滑移动（支持按住 Shift 奔跑疾行）
    const { dx, dy } = input.getMovementVector();
    const isMoving = dx !== 0 || dy !== 0;
    this.isSprinting = isMoving && input.isActionDown('sprint') && !this.isStunned();
    const moveSpeed = this.isSprinting ? this.speed * this.sprintMultiplier : this.speed;
    if (!this.isStunned()) {
      if (isMoving) {
        this.vx += (dx * moveSpeed - this.vx) * 14 * dt;
        this.vy += (dy * moveSpeed - this.vy) * 14 * dt;
      }
    }

    // 更新基础物理位移
    this.updatePhysics(dt);

    // 8. 普攻连击 (支持缓冲与长按连发)
    if ((this.attackBufferTimer > 0 || input.mouse.leftDown) && this.cooldowns.attack <= 0 && !this.isStunned()) {
      this.attackBufferTimer = 0;
      this._performBasicAttack();
    }
  }

  _performDash(input) {
    const cfg = SkillsConfig.space;
    this.cooldowns.space = cfg.cooldown;
    this.iFrameTimer = cfg.iFrameDuration;
    this.perfectDodgeTriggered = false;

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
      color: 'rgba(255, 71, 87, 0.7)'
    });
  }

  _performBasicAttack() {
    const cfg = SkillsConfig.attack;
    const step = cfg.steps[this.comboIndex];
    this.cooldowns.attack = cfg.cooldown;

    // 普攻微前踏寸劲感
    if (step.lunge) {
      this.applyImpulse(Math.cos(this.aimAngle) * step.lunge, Math.sin(this.aimAngle) * step.lunge);
    }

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
    this.comboResetTimer = 0.85;
  }

  takeDamage(amount) {
    if (this.isDead) return;

    // 无敌帧内触发极限闪避奖励
    if (this.iFrameTimer > 0) {
      if (!this.perfectDodgeTriggered) {
        this.perfectDodgeTriggered = true;
        const gain = SkillsConfig.space.perfectDodgeDouqiGain || 25;
        this.gainDouqi(gain);
        this.gainSoul(10);
        globalEvents.emit('triggerHitstop', 2);
        globalEvents.emit('spawnDamageText', {
          x: this.x,
          y: this.y - 22,
          text: `极限闪避! +${gain}斗气`,
          color: '#00f0ff',
          size: 17
        });
      }
      return;
    }

    const dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    this.hitFlashTimer = 0.12;
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('triggerScreenShake', 5);
    globalEvents.emit('spawnDamageText', { x: this.x, y: this.y - 16, text: `-${dmg}`, color: '#ff4757', size: 18 });

    if (this.hp <= 0) {
      this.isDead = true;
      globalEvents.emit('playerDied');
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 奔跑疾行风环效果
    if (this.isSprinting && this.iFrameTimer <= 0) {
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = '#ffa502';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 闪避无敌残影外圈
    if (this.iFrameTimer > 0) {
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 身体主体
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // 瞄准方向指针
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + Math.cos(this.aimAngle) * (this.radius + 13), this.y + Math.sin(this.aimAngle) * (this.radius + 13));
    ctx.stroke();

    ctx.restore();
  }
}
