import { drawCharacterModel } from '../core/SpriteRenderer.js';
import { Enemy } from './Enemy.js';
import { EnemiesConfig } from '../data/enemies.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 关底 Boss 实体类 (加列怒 · 一星斗师)
 * 拥有独立削韧计算的霸体护甲、裂地震击红圈预警、破韧3秒瘫痪(1.4x易伤)与半血狂暴二阶段
 */
export class Boss extends Enemy {
  constructor(x, y, configType = 'jialienu') {
    super(x, y, configType);
    const cfg = EnemiesConfig[configType];

    this.isBoss = true;
    this.maxPoise = cfg.maxPoise || 200;
    this.poise = this.maxPoise;
    this.isPoiseBroken = false;
    this.poiseRecoveryTimer = 0;

    // 二阶段狂暴标记 (50% HP 触发)
    this.isEnraged = false;
    this.poiseBreakCount = 0;
    this.waterOrbTimer = 2.4;
    if (configType === 'ruolin') {
      globalEvents.emit('yaolaoVoice', '若琳的水幕护体大幅削减轻击！按右键弹反她的水球，或长按左键蓄力重劈、叠满暗劲用【[E] 八极崩】破幕！');
    }

    // Boss 技能蓄力预警
    this.smashCooldown = cfg.smashCooldown || 4.8;
    this.smashTimer = 2.2;
    this.isSmashWarning = false;
    this.warningDuration = cfg.smashWarningDuration || 0.78;
    this.warningTimer = 0;
    this.smashRadius = cfg.smashRadius || 130;
    this.smashDamage = cfg.smashDamage || 38;

    globalEvents.emit('bossSpawned', {
      name: this.name,
      hp: this.hp,
      maxHp: this.maxHp,
      poise: this.poise,
      maxPoise: this.maxPoise
    });
  }

  update(dt, player, allEnemies = []) {
    if (this.isDead) return;

    // 1. 霸体恢复逻辑
    if (this.isPoiseBroken) {
      this.poiseRecoveryTimer -= dt;
      if (this.poiseRecoveryTimer <= 0) {
        this.isPoiseBroken = false;
        this.poise = this.maxPoise;
        globalEvents.emit('bossPoiseChanged', { poise: this.poise, maxPoise: this.maxPoise });
        globalEvents.emit('spawnDamageText', {
          x: this.x,
          y: this.y - this.radius - 16,
          text: '斗气护体恢复!',
          color: '#ffa502',
          size: 16
        });
      }
    }

    // 2. 蓄力前摇状态
    if (this.isSmashWarning) {
      this._updateBuffs(dt);
      if (this.isDead) return;
      this.warningTimer -= dt;
      if (this.warningTimer <= 0) {
        this._executeSmash(player);
      }
      this.updatePhysics(dt);
      return;
    }

    // 3. 技能冷却与施放（若琳导师定期施放可被右键弹反的追踪水球）
    if (!this.isPoiseBroken && !this.isStunned() && player && !player.isDead) {
      if (this.type === 'ruolin') {
        this.waterOrbTimer -= dt;
        if (this.waterOrbTimer <= 0) {
          this.waterOrbTimer = 3.8;
          globalEvents.emit('spawnProjectile', {
            x: this.x,
            y: this.y,
            targetX: player.x,
            targetY: player.y,
            speed: 230,
            damage: 22,
            radius: 10,
            color: '#00f0ff',
            life: 4.5,
            homing: true,
            reflectable: true,
            owner: this
          });
          globalEvents.emit('spawnDamageText', {
            x: this.x,
            y: this.y - this.radius - 18,
            text: '凝水成球! (可右键弹反)',
            color: '#74b9ff',
            size: 15
          });
        }
      }
      this.smashTimer -= dt;
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      if (this.smashTimer <= 0 && dist < 165) {
        this._startSmashWarning();
        return;
      }
    }

    super.update(dt, player, allEnemies);
  }

  _startSmashWarning() {
    this.isSmashWarning = true;
    this.isWindingUp = false;
    this.warningTimer = this.isEnraged ? this.warningDuration * 0.85 : this.warningDuration;
    this.vx = 0;
    this.vy = 0;
    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - this.radius - 20,
      text: this.type === 'ruolin' ? '水幕震波!' : '裂地震击!',
      color: '#ff4757',
      size: 18
    });
  }

  _executeSmash(player) {
    this.isSmashWarning = false;
    this.smashTimer = this.isEnraged ? this.smashCooldown * 0.72 : this.smashCooldown;

    globalEvents.emit('triggerScreenShake', 18);
    globalEvents.emit('spawnEffect', {
      type: 'smashShockwave',
      x: this.x,
      y: this.y,
      radius: this.smashRadius,
      color: this.type === 'ruolin' ? '#0984e3' : '#ff3838'
    });

    if (player && !player.isDead) {
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      if (dist < this.smashRadius + player.radius) {
        const res = player.takeDamage(this.isEnraged ? this.smashDamage * 1.15 : this.smashDamage, this);
        if (!res || !res.parried) {
          const angle = Math.atan2(player.y - this.y, player.x - this.x);
          player.applyImpulse(Math.cos(angle) * 780, Math.sin(angle) * 780);
        }
      }
    }
  }

  takeDamage(amount, canStun = true, customTextColor = null, poiseDamage = null, isHeavy = false) {
    if (this.isDead) return;

    // 若琳水幕护体机制：未破幕时轻击被水幕减免 60%，逼迫玩家用蓄力重劈、弹反水球或八极崩破幕
    let rawAmount = amount;
    let shielded = false;
    if (this.type === 'ruolin' && !this.isPoiseBroken && !isHeavy) {
      rawAmount = amount * 0.4;
      shielded = true;
    }

    // 破韧瘫痪状态受到 1.4 倍易伤
    const actualDamage = Math.max(1, Math.round(this.isPoiseBroken ? rawAmount * 1.4 : rawAmount));
    this.hp = Math.max(0, this.hp - actualDamage);
    this.hitFlashTimer = 0.1;

    // 半血触发二阶段狂暴
    if (!this.isEnraged && this.hp > 0 && this.hp <= this.maxHp * 0.5) {
      this.isEnraged = true;
      this.speed *= 1.2;
      this.color = '#d63031';
      globalEvents.emit('triggerScreenShake', 12);
      globalEvents.emit('spawnEffect', {
        type: 'blast',
        x: this.x,
        y: this.y,
        radius: 140,
        color: '#ff4757'
      });
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - this.radius - 28,
        text: '斗师狂怒 · 二阶段!',
        color: '#ff3838',
        size: 24
      });
    }

    // 独立削韧计算（避免高伤一发瞬破）
    if (!this.isPoiseBroken) {
      const pDmg = poiseDamage !== null ? poiseDamage : Math.round(amount * 0.35);
      this.poise = Math.max(0, this.poise - pDmg);
      if (this.poise <= 0) {
        this.isPoiseBroken = true;
        this.poiseBreakCount++;
        this.stunTimer = 3.0; // 破韧大瘫痪 3 秒
        this.poiseRecoveryTimer = 4.2;
        this.isSmashWarning = false;
        this.isWindingUp = false;
        globalEvents.emit('triggerScreenShake', 14);
        globalEvents.emit('triggerHitstop', 6);
        globalEvents.emit('triggerSlowMo', { duration: 0.14, scale: 0.25 });
        globalEvents.emit('spawnDamageText', {
          x: this.x,
          y: this.y - 34,
          text: '霸体击碎! 易伤+40%',
          color: '#00f0ff',
          size: 24
        });
      }
    }

    globalEvents.emit('bossHpChanged', { hp: this.hp, maxHp: this.maxHp });

    // 若琳导师专属原著考校机制：击破 2 次水幕护盾或血量降至 50% 即收手判通过，绝非生死搏杀！
    if (this.type === 'ruolin' && !this.isDead && (this.hp <= this.maxHp * 0.5 || this.poiseBreakCount >= 2)) {
      this.isDead = true;
      this.isSmashWarning = false;
      this.isWindingUp = false;
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - this.radius - 26,
        text: '水幕已破 · 考校通过!',
        color: '#2ed573',
        size: 20
      });
      globalEvents.emit('bossDied', this);
      globalEvents.emit('enemyDied', this);
      return;
    }
    globalEvents.emit('bossPoiseChanged', { poise: this.poise, maxPoise: this.maxPoise });

    const textX = this.x + (Math.random() * 30 - 15);
    const textY = this.y - this.radius - 12;
    globalEvents.emit('spawnDamageText', {
      x: textX,
      y: textY,
      text: shielded ? `水幕减伤 -${actualDamage}` : `-${actualDamage}`,
      color: shielded ? '#74b9ff' : (customTextColor || (this.isPoiseBroken ? '#ff3838' : '#ffa502')),
      size: this.isPoiseBroken ? 25 : (shielded ? 15 : 19)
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

    // 1. 斗技蓄力预警圈（加列怒红圈 / 若琳导师水蓝圈）
    if (this.isSmashWarning) {
      const total = this.isEnraged ? this.warningDuration * 0.85 : this.warningDuration;
      const progress = Math.min(1, 1 - (this.warningTimer / total));
      const isWater = this.type === 'ruolin';
      ctx.strokeStyle = isWater ? 'rgba(9, 132, 227, 0.95)' : 'rgba(255, 56, 56, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.smashRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isWater ? 'rgba(9, 132, 227, 0.26)' : 'rgba(255, 56, 56, 0.25)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.smashRadius * progress, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1.5 Boss 普攻扇形前摇预警（接触本身不掉血，仅出招命中才掉血）
    if (this.isWindingUp && !this.isSmashWarning) {
      const progress = Math.min(1, 1 - this.windupTimer / Math.max(0.01, this.windupDuration));
      const coneRange = this.attackRange + 14;
      const halfArc = Math.PI / 4.2;
      ctx.fillStyle = `rgba(255, 165, 2, ${0.14 + progress * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.arc(this.x, this.y, coneRange, this.aimAngle - halfArc, this.aimAngle + halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = this.type === 'ruolin' ? '#74b9ff' : '#ff4757';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 2. Boss 本体 (破韧时闪蓝光)
    const isRuolin = this.type === 'ruolin';
    const bMoving = Math.hypot(this.vx || 0, this.vy || 0) > 10;
    const bPose = this.isPoiseBroken ? 'stun' : (this.isSmashWarning || this.isWindingUp ? 'windup' : (bMoving ? 'walk' : 'idle'));
    drawCharacterModel(ctx, {
      spriteKey: isRuolin ? 'ruolin' : null,
      x: this.x,
      y: this.y,
      facingAngle: this.aimAngle || Math.PI / 2,
      robeColor: this.isPoiseBroken ? '#2f3542' : (isRuolin ? '#1b6ca8' : this.color),
      robeDark: isRuolin ? '#12466e' : '#1e272e',
      trimColor: isRuolin ? '#81ecec' : '#ffa502',
      sashColor: isRuolin ? '#00cec9' : '#e17055',
      hairColor: '#151722',
      isFemale: isRuolin,
      isBoss: true,
      isMoving: bMoving,
      isHitFlash: this.hitFlashTimer > 0,
      weapon: isRuolin ? 'water_ribbon' : null,
      pose: bPose,
      poseProgress: 0.8,
      auraColor: !this.isPoiseBroken ? (isRuolin ? 'rgba(0, 210, 255, 0.78)' : 'rgba(255, 165, 2, 0.75)') : null
    });

    // 3. 霸体/水幕护盾光环
    if (!this.isPoiseBroken) {
      ctx.strokeStyle = isRuolin ? 'rgba(0, 210, 255, 0.85)' : (this.isEnraged ? 'rgba(255, 71, 87, 0.9)' : 'rgba(255, 165, 2, 0.75)');
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
