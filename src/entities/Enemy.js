import { drawCharacterModel, drawSpecialEntityModel } from '../core/SpriteRenderer.js';
import { Entity } from './Entity.js';
import { EnemiesConfig } from '../data/enemies.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 敌人实体类
 * 支持可预判攻击前摇(Telegraph)、萧宁木石拳全dt状态机、灼烧真实DoT与群体软分离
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
    this.windupDuration = cfg.windupDuration || 0.38;
    this.attackTimer = 0.4 + Math.random() * 0.4; // 开场微错峰，防止全员同帧齐射
    this.canMove = cfg.canMove !== false;
    this.isElite = !!cfg.isElite;
    this.isOptional = !!cfg.isOptional;

    // 常规攻击前摇状态
    this.isWindingUp = false;
    this.vacuumPullTimer = 0;
    this.hasAttackedOnce = false;
    this.ambushTriggered = false;
    this.xiaoningEnraged = false;
    this.xiaoningEnrageTimer = 0;
    this.weakenedTimer = 0;
    this.chargeChainRemaining = 0;
    this.poisonMistTimer = 2.4;
    this.darkForceMarks = 0;
    this.darkForceDecayTimer = 0;
    this.windupTimer = 0;
    this.aimAngle = 0;

    // 远程弓弩手特有
    this.keepDistance = cfg.keepDistance || 0;
    this.projectileSpeed = cfg.projectileSpeed || 390;

    // 精英怪萧宁：木石拳状态机 (idle | windup | charging | recovery)
    this.specialCooldown = cfg.specialCooldown || 4.8;
    this.specialTimer = 2.0;
    this.chargeState = 'idle';
    this.chargeTimer = 0;
    this.chargeDir = { x: 0, y: 0 };
    this.chargeHitDone = false;
    this.chargeConfig = {
      windup: cfg.chargeWindup || 0.65,
      duration: cfg.chargeDuration || 0.34,
      recovery: cfg.chargeRecovery || 0.45,
      speed: cfg.chargeSpeed || 560,
      damage: cfg.chargeDamage || 28
    };

    // 持续状态 (darkForce / burn)
    this.buffs = [];
  }

  update(dt, player, allEnemies = []) {
    if (this.isDead) return;

    // 1. 状态效果结算 (暗劲引爆、灼烧跳伤)
    this._updateBuffs(dt);
    if (this.isDead) return;

    if (this.vacuumPullTimer > 0) this.vacuumPullTimer = Math.max(0, this.vacuumPullTimer - dt);
    if (this.darkForceDecayTimer > 0) {
      this.darkForceDecayTimer -= dt;
      if (this.darkForceDecayTimer <= 0) this.darkForceMarks = 0;
    }
    if (this.weakenedTimer > 0) this.weakenedTimer = Math.max(0, this.weakenedTimer - dt);

    // 萧宁专属原著机制：半血服用【增气散】进入 6 秒狂暴，结束后触发 3.5 秒药力反噬（虚弱易伤 ×1.5）
    if (this.type === 'xiaoning') {
      if (!this.xiaoningEnraged && this.hp <= this.maxHp * 0.55) {
        this.xiaoningEnraged = true;
        this.xiaoningEnrageTimer = 6.0;
        this.speed = Math.round(this.speed * 1.28);
        this.attackCooldown = Math.max(1.0, this.attackCooldown * 0.78);
        this.isWindingUp = false;
        this.stunTimer = Math.max(this.stunTimer, 0.35);
        globalEvents.emit('triggerSlowMo', { duration: 0.22, scale: 0.28 });
        globalEvents.emit('triggerScreenShake', 12);
        globalEvents.emit('spawnDamageText', {
          x: this.x,
          y: this.y - this.radius - 28,
          text: '可恶！暗吞【增气散】· 狂暴!!',
          color: '#ff4757',
          size: 19
        });
        globalEvents.emit('spawnEffect', { type: 'blast', x: this.x, y: this.y, radius: 110, color: '#ff4757' });
        globalEvents.emit('yaolaoVoice', '小心！这小子眼看打不过竟暗吞了增气散！按右键精准弹反打断他的三连冲，或熬过六秒等药力反噬！');
      } else if (this.xiaoningEnrageTimer > 0) {
        this.xiaoningEnrageTimer -= dt;
        if (this.xiaoningEnrageTimer <= 0) {
          this.weakenedTimer = 3.5;
          this.speed = Math.round(this.speed / 1.28);
          globalEvents.emit('spawnDamageText', {
            x: this.x,
            y: this.y - this.radius - 26,
            text: '增气散反噬 · 虚弱易伤×1.5!',
            color: '#c56cf0',
            size: 17
          });
        }
      }
    }

    // 2. 硬直衰减（硬直会打断普通攻击前摇）
    if (this.isStunned()) {
      this.isWindingUp = false;
      if (this.chargeState === 'windup') {
        this.chargeState = 'idle';
      }
      this.updatePhysics(dt);
      return;
    }

    if (this.attackTimer > 0) this.attackTimer -= dt;
    if (this.specialTimer > 0) this.specialTimer -= dt;

    // 3. AI 行为树
    if (this.canMove && player && !player.isDead) {
      this._updateAI(dt, player);
      this._applySeparation(allEnemies, dt);
    }

    this.updatePhysics(dt);
  }

  _applySeparation(allEnemies, dt) {
    if (!allEnemies || allEnemies.length <= 1) return;
    let sepX = 0;
    let sepY = 0;
    for (const other of allEnemies) {
      if (other === this || other.isDead) continue;
      const dx = this.x - other.x;
      const dy = this.y - other.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.radius + other.radius + 8;
      if (dist > 0 && dist < minDist) {
        const push = (minDist - dist) / minDist;
        sepX += (dx / dist) * push;
        sepY += (dy / dist) * push;
      }
    }
    if (sepX !== 0 || sepY !== 0) {
      this.vx += sepX * 320 * dt;
      this.vy += sepY * 320 * dt;
    }
  }

  _updateAI(dt, player) {
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    const angle = Math.atan2(player.y - this.y, player.x - this.x);

    // A. 精英怪萧宁：木石拳冲锋状态机 (纯 dt 驱动，受暂停控制)
    if (this.type === 'xiaoning') {
      if (this.chargeState === 'windup') {
        this.chargeTimer -= dt;
        this.vx *= 0.85;
        this.vy *= 0.85;
        if (this.chargeTimer <= 0) {
          this.chargeState = 'charging';
          this.chargeTimer = this.chargeConfig.duration;
          this.chargeHitDone = false;
        }
        return;
      }

      if (this.chargeState === 'charging') {
        this.chargeTimer -= dt;
        this.vx = this.chargeDir.x * this.chargeConfig.speed;
        this.vy = this.chargeDir.y * this.chargeConfig.speed;
        if (!this.chargeHitDone && dist < this.radius + player.radius + 6) {
          this.chargeHitDone = true;
          const res = player.takeDamage(this.chargeConfig.damage, this);
          if (!res || !res.parried) {
            player.applyImpulse(this.chargeDir.x * 520, this.chargeDir.y * 520);
          }
        }
        if (this.chargeTimer <= 0) {
          if (this.chargeChainRemaining > 0 && this.xiaoningEnrageTimer > 0 && !this.isStunned()) {
            this.chargeChainRemaining--;
            this.chargeState = 'windup';
            this.chargeTimer = 0.36;
            this.chargeDir = { x: Math.cos(angle), y: Math.sin(angle) };
            globalEvents.emit('spawnDamageText', {
              x: this.x,
              y: this.y - this.radius - 18,
              text: '木石拳·连冲!',
              color: '#ff4757',
              size: 15
            });
          } else {
            this.chargeState = 'recovery';
            this.chargeTimer = this.chargeConfig.recovery;
          }
        }
        return;
      }

      if (this.chargeState === 'recovery') {
        this.chargeTimer -= dt;
        if (this.chargeTimer <= 0) {
          this.chargeState = 'idle';
        }
        return;
      }

      if (dist < 240 && dist > 60 && this.specialTimer <= 0 && !this.isWindingUp) {
        this.specialTimer = this.xiaoningEnrageTimer > 0 ? this.specialCooldown * 0.65 : this.specialCooldown;
        this.chargeState = 'windup';
        this.chargeTimer = this.xiaoningEnrageTimer > 0 ? 0.40 : this.chargeConfig.windup;
        this.chargeChainRemaining = this.xiaoningEnrageTimer > 0 ? 2 : 0;
        this.chargeDir = { x: Math.cos(angle), y: Math.sin(angle) };
        globalEvents.emit('spawnDamageText', {
          x: this.x,
          y: this.y - this.radius - 18,
          text: '木石拳·蓄力!',
          color: '#a29bfe',
          size: 15
        });
        return;
      }
    }

    // B. 处理正在进行的普通攻击 / 瞄准前摇
    if (this.isWindingUp) {
      this.windupTimer -= dt;
      if (this.windupTimer <= 0) {
        this.isWindingUp = false;
        this.hasAttackedOnce = true;
        this.attackTimer = this.attackCooldown;

        if (this.type === 'archer' || this.type === 'liuxi') {
          const spreads = this.type === 'liuxi' ? [-0.22, 0, 0.22] : [0];
          const projColor = this.type === 'liuxi' ? '#c56cf0' : '#20bf6b';
          for (const offset of spreads) {
            const a = this.aimAngle + offset;
            globalEvents.emit('spawnProjectile', {
              x: this.x,
              y: this.y,
              targetX: this.x + Math.cos(a) * 100,
              targetY: this.y + Math.sin(a) * 100,
              speed: this.projectileSpeed,
              damage: this.damage,
              color: projColor
            });
          }
        } else {
          // 近战扇形出招结算：仅当玩家留在攻击扇形内才掉血（接触本身绝不扣血）
          const curDist = Math.hypot(player.x - this.x, player.y - this.y);
          const toPlayer = Math.atan2(player.y - this.y, player.x - this.x);
          let diff = toPlayer - this.aimAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const halfArc = Math.PI / 4.2;
          if (curDist <= this.attackRange + player.radius + 8 && Math.abs(diff) <= halfArc) {
            const res = player.takeDamage(this.damage, this);
            if (!res || !res.parried) {
              player.applyImpulse(Math.cos(toPlayer) * 260, Math.sin(toPlayer) * 260);
            }
          }
          globalEvents.emit('spawnEffect', {
            type: 'slash',
            x: this.x,
            y: this.y,
            angle: this.aimAngle,
            range: this.attackRange + 8,
            arc: Math.PI / 2.2,
            color: 'rgba(255, 71, 87, 0.7)'
          });
        }
      }
      return;
    }

    // C. 远程弩手 / 柳席（毒雾封区 + 后撤抛毒针）
    if (this.type === 'archer' || this.type === 'liuxi') {
      if (this.type === 'liuxi') {
        this.poisonMistTimer -= dt;
        if (this.poisonMistTimer <= 0 && dist < 240) {
          this.poisonMistTimer = 5.2;
          this.hasAttackedOnce = true;
          globalEvents.emit('spawnHazard', {
            type: 'poison_mist',
            x: this.x,
            y: this.y,
            radius: 95,
            duration: 7.0,
            tickDamage: 10,
            owner: this
          });
          this.applyImpulse(-Math.cos(angle) * 440, -Math.sin(angle) * 440);
          globalEvents.emit('spawnDamageText', {
            x: this.x,
            y: this.y - 26,
            text: '蚀骨毒雾·封阵!',
            color: '#c56cf0',
            size: 16
          });
          globalEvents.emit('yaolaoVoice', '别踩毒雾！用【[R] 吹火掌】点着那片毒雾，反烧柳席个措手不及！');
          return;
        }
      }
      if (dist < this.keepDistance) {
        this.vx -= Math.cos(angle) * this.speed * dt * 8;
        this.vy -= Math.sin(angle) * this.speed * dt * 8;
      } else if (dist > this.keepDistance + 60) {
        this.vx += Math.cos(angle) * this.speed * dt * 8;
        this.vy += Math.sin(angle) * this.speed * dt * 8;
      }

      if (this.attackTimer <= 0 && dist < this.attackRange) {
        this.isWindingUp = true;
        this.windupTimer = this.windupDuration;
        this.aimAngle = angle;
      }
      return;
    }

    // D. 常规近战追击与起手前摇
    if (dist > this.attackRange) {
      this.vx += Math.cos(angle) * this.speed * dt * 10;
      this.vy += Math.sin(angle) * this.speed * dt * 10;
    } else if (this.attackTimer <= 0) {
      this.isWindingUp = true;
      this.windupTimer = this.windupDuration;
      this.aimAngle = angle;
    }
  }

  _updateBuffs(dt) {
    for (let i = this.buffs.length - 1; i >= 0; i--) {
      const b = this.buffs[i];
      b.timer -= dt;

      // 暗劲连续引爆（视为重击/斗技暗劲，不受若琳水幕轻击减伤）
      if (b.type === 'darkForce' && b.timer <= 0) {
        if (b.ticks > 0) {
          b.ticks--;
          b.timer = b.interval || 0.08;
          globalEvents.emit('darkForceDetonate', { x: this.x, y: this.y, remainingTicks: b.ticks });
          this.takeDamage(b.tickDamage || 16, false, '#ffffff', b.poiseDamage || 6, true);
          if (this.isDead) break;
          this.hitFlashTimer = 0.07;
          if (b.ticks === 0) {
            globalEvents.emit('triggerScreenShake', 8);
          }
        } else {
          this.buffs.splice(i, 1);
        }
        continue;
      }

      // 灼烧真实持续掉血 (每秒跳伤)
      if (b.type === 'burn') {
        b.tickTimer -= dt;
        if (b.tickTimer <= 0) {
          b.tickTimer += b.interval || 1.0;
          this.takeDamage(b.tickDamage || 10, false, '#ff9f1a', 4);
        }
        if (b.timer <= 0) {
          this.buffs.splice(i, 1);
        }
      }
    }
  }

  addDarkForceMark(count = 1) {
    if (this.isDead || count <= 0) return;
    this.darkForceMarks = Math.min(6, (this.darkForceMarks || 0) + count);
    this.darkForceDecayTimer = 7.0;
  }

  takeDamage(amount, canStun = true, customTextColor = null, poiseDamage = 0, isHeavy = false) {
    if (this.isDead) return;

    const dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    this.hitFlashTimer = 0.1;
    if (canStun && this.type !== 'dummy' && this.chargeState !== 'charging') {
      this.stunTimer = Math.max(this.stunTimer, this.isElite ? 0.18 : 0.28);
    }

    const textX = this.x + (Math.random() * 24 - 12);
    const textY = this.y - this.radius - 8;
    globalEvents.emit('spawnDamageText', {
      x: textX,
      y: textY,
      text: `-${dmg}`,
      color: customTextColor || (this.isElite ? '#ff3838' : '#ffa502'),
      size: this.isElite ? 21 : 16
    });

    if (this.hp <= 0) {
      this.isDead = true;
      globalEvents.emit('enemyDied', this);
    }
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 萧宁木石拳冲锋预警线
    if (this.type === 'xiaoning' && this.chargeState === 'windup') {
      const length = this.chargeConfig.speed * this.chargeConfig.duration;
      const progress = 1 - (this.chargeTimer / this.chargeConfig.windup);
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.atan2(this.chargeDir.y, this.chargeDir.x));
      ctx.fillStyle = `rgba(162, 155, 254, ${0.15 + progress * 0.35})`;
      ctx.fillRect(0, -this.radius, length, this.radius * 2);
      ctx.strokeStyle = 'rgba(255, 71, 87, 0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, -this.radius, length, this.radius * 2);
      ctx.restore();
    }

    // 远程弩手 / 柳席【蚀骨毒粉】瞄准预警线
    if ((this.type === 'archer' || this.type === 'liuxi') && this.isWindingUp) {
      const spreads = this.type === 'liuxi' ? [-0.22, 0, 0.22] : [0];
      const lineColor = this.type === 'liuxi' ? 'rgba(197, 108, 240, 0.85)' : 'rgba(255, 71, 87, 0.65)';
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = this.type === 'liuxi' ? 2.5 : 1.5;
      ctx.setLineDash([6, 4]);
      for (const offset of spreads) {
        const a = this.aimAngle + offset;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + Math.cos(a) * 290, this.y + Math.sin(a) * 290);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // 近战扇形出招预警区（离开扇形范围即可无伤规避，接触不扣血）
    if (this.isWindingUp && this.type !== 'archer' && this.type !== 'liuxi') {
      const progress = Math.min(1, 1 - this.windupTimer / Math.max(0.01, this.windupDuration));
      const coneRange = this.attackRange + 10;
      const halfArc = Math.PI / 4.2;

      ctx.fillStyle = `rgba(255, 165, 2, ${0.14 + progress * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.arc(this.x, this.y, coneRange, this.aimAngle - halfArc, this.aimAngle + halfArc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 71, 87, 0.88)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 灼烧状态外圈光效
    const isBurning = this.buffs.some((b) => b.type === 'burn');
    if (isBurning) {
      ctx.strokeStyle = 'rgba(255, 159, 26, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(this.x - this.radius - 3, this.y - this.radius - 3, (this.radius + 3) * 2, (this.radius + 3) * 2);
    }

    // 萧宁反噬虚弱紫色提示圈
    if (this.weakenedTimer > 0) {
      ctx.strokeStyle = 'rgba(197, 108, 240, 0.9)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2.5D 敌人精绘建模（木桩/赤尾狼/萧宁/柳席专属造型）
    if (this.type === 'dummy' || this.type === 'wolf') {
      drawSpecialEntityModel(ctx, this.type, {
        x: this.x,
        y: this.y,
        radius: this.radius,
        facingAngle: this.aimAngle || 0,
        color: this.hitFlashTimer > 0 ? '#ffffff' : this.color
      });
    } else {
      const isEnragedXN = this.type === 'xiaoning' && this.xiaoningEnrageTimer > 0;
      const isMoving = Math.hypot(this.vx || 0, this.vy || 0) > 12;
      let ePose = isMoving ? 'walk' : 'idle';
      let eProg = 0;
      if (this.stunTimer > 0 || this.chargeState === 'recovery') {
        ePose = 'stun';
      } else if (this.chargeState === 'charging') {
        ePose = 'dash';
      } else if (this.isWindingUp || this.chargeState === 'windup') {
        ePose = 'windup';
        eProg = 0.85;
      }
      const robeColor = this.chargeState === 'recovery'
        ? '#57606f'
        : (this.type === 'liuxi' ? '#3a1b4a' : (this.type === 'xiaoning' ? '#3c2468' : this.color));
      const robeDark = this.type === 'liuxi' ? '#251030' : (this.type === 'xiaoning' ? '#261645' : '#1e272e');
      const trimColor = this.type === 'liuxi' ? '#c56cf0' : (isEnragedXN ? '#ff4757' : '#d1d8e0');
      const eWeapon = this.type === 'xiaoning' ? 'fists_wood' : (this.type === 'liuxi' ? 'poison_censer' : null);
      const eSpriteKey = this.type === 'xiaoning' ? 'xiaoning' : (this.type === 'liuxi' ? 'liuxi' : null);
      drawCharacterModel(ctx, {
        spriteKey: eSpriteKey,
        x: this.x,
        y: this.y,
        facingAngle: this.aimAngle || 0,
        robeColor,
        robeDark,
        trimColor,
        sashColor: isEnragedXN ? '#ff4757' : '#8e44ad',
        hairColor: '#181920',
        scale: this.isElite ? 1.08 : 0.96,
        isMoving,
        isHitFlash: this.hitFlashTimer > 0,
        weapon: eWeapon,
        pose: ePose,
        poseProgress: eProg,
        auraColor: isEnragedXN ? 'rgba(255, 71, 87, 0.85)' : (this.type === 'liuxi' ? 'rgba(197, 108, 240, 0.55)' : null)
      });
    }

    // 头顶血条与精英名称
    if (this.type !== 'dummy') {
      const barW = this.radius * 2.2;
      const barH = 4;
      const barX = this.x - barW / 2;
      const barY = (this.type === 'xiaoning' || this.type === 'liuxi') ? (this.y - 78) : (this.y - this.radius - 26);

      ctx.fillStyle = '#2f3542';
      ctx.fillRect(barX, barY, barW, barH);

      const hpRatio = Math.max(0, this.hp / this.maxHp);
      ctx.fillStyle = this.isElite ? '#ff4757' : '#2ed573';
      ctx.fillRect(barX, barY, barW * hpRatio, barH);

      if (this.isElite) {
        ctx.fillStyle = '#f1f2f6';
        ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x, barY - 4);
      }
    } else {
      ctx.fillStyle = '#dcdde1';
      ctx.font = '11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('练招木桩', this.x, this.y - this.radius - 6);
    }

    // 暗劲印记点（供玩家判断 [E] 八极崩最佳引爆时机）
    if (this.darkForceMarks > 0 && !this.isDead) {
      const total = this.darkForceMarks;
      const gap = 8;
      const startX = this.x - ((total - 1) * gap) / 2;
      const markY = this.y - this.radius - 22;
      for (let i = 0; i < total; i++) {
        ctx.fillStyle = total >= 4 ? '#ff3838' : '#ffa502';
        ctx.beginPath();
        ctx.arc(startX + i * gap, markY, total >= 4 ? 3.4 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
