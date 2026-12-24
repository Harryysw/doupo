import { drawCharacterModel } from '../core/SpriteRenderer.js';
import { Entity } from './Entity.js';
import { SkillsConfig } from '../data/skills.config.js';
import { RealmsConfig, REALM_ORDER, isRealmAtLeast } from '../data/realms.config.js';
import { globalEvents } from '../core/EventBus.js';

export const SKILL_MASTERY_TIERS = [
  { tier: 0, name: '入门', minExp: 0 },
  { tier: 1, name: '小成', minExp: 50 },
  { tier: 2, name: '大成', minExp: 130 },
  { tier: 3, name: '圆满', minExp: 230 }
];

/**
 * 主角实体 (萧炎)
 * 支持 8 向平滑移动、奔跑疾行、输入缓冲、普攻 3 连击、斗气/灵魂循环、
 * 连续修为破境、安全区打坐吐纳、经脉暗伤惩罚与斗技四阶熟练度质变
 */
export class Player extends Entity {
  constructor(x = 0, y = 0) {
    super(x, y, 16);
    this.color = '#ff4757';

    // 境界属性与修为进度
    this.realmId = 'qi_3';
    this.bonusMaxHp = 0;
    this.cultivationExp = 0;
    this.liquidBuffTimer = 0; // 筑基灵液温养倒计时（打坐修为效率 ×2）
    this.meridianInjury = false; // 经脉暗伤（死亡护脉撤离产生，攻 -10%，打坐或回春散清除）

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

    // 灵魂力量
    this.bonusMaxSoul = 0;
    this.maxSoul = realm.soulMax || 40;
    this.soul = this.maxSoul;
    this.soulRegen = realm.soulRegen || 3;
    this.soulTier = realm.soulTier || '凡境初期';

    // 主修功法（晋升一星斗者后抉择《焚诀》）
    this.gongfa = null;

    // 标志兵器：玄重尺（carry 背负修炼加成 / wield 持尺重劈）
    this.hasHeavyRuler = false;
    this.heavyRulerMode = 'carry';

    // 核心人物好感/羁绊值
    this.bonds = {
      xuner: 10,
      xiaoyu: 0,
      yafei: 0,
      yaolao: 10
    };

    // 斗技解锁状态与四阶熟练度
    // 右键格挡/完美弹反 与 左键长按蓄力重击状态
    this.isBlocking = false;
    this.parryWindowTimer = 0;       // 0.22s 完美弹反判定窗
    this.parryCooldown = 0;          // 防止狂点右键无限刷弹反窗 (0.38s)
    this.parryCounterReadyTimer = 0; // 弹反成功后 1.6s 内左键派生重尺反震/化劲反击
    this.chargeTimer = 0;            // 左键长按蓄力计时 (>=0.42s 释放蓄力重击)
    this.isCharging = false;

    this.unlockedSkills = new Set(['attack', 'space']);
    this.skillProficiency = {
      q: 0,
      e: 0,
      r: 0
    };

    // 打坐吐纳状态
    this.isMeditating = false;
    this.meditateAccum = 0;
    this.meditateVisualPhase = 0;

    // 冷却时间池
    this.cooldowns = {
      attack: 0,
      space: 0,
      q: 0,
      e: 0,
      r: 0
    };

    // 输入缓冲
    this.attackBufferTimer = 0;
    this.dashBufferTimer = 0;

    // 普攻 3 连击状态
    this.comboIndex = 0;
    this.comboResetTimer = 0;
    this.animSwingTimer = 0;
    this.animSwingDuration = 0.28;
    this.animComboStep = 0;
    this.animAttackStyle = 'combo_1';
    this.parryFlashTimer = 0;
    this.dashAfterimages = [];
    this.stepDust = [];
    this.stepDustTimer = 0;

    // 闪避与无敌帧状态
    this.iFrameTimer = 0;
    this.perfectDodgeTriggered = false;

    // 朝向与奔跑状态
    this.aimAngle = 0;
    this.moveFacingAngle = Math.PI / 2; // 平时移动/站立朝向（与鼠标出招朝向解耦，彻底消除太空步）
    this.combatFaceTimer = 0;
    this.isSprinting = false;
    this.sprintMultiplier = 1.48;
  }

  /** 有效攻击倍率（含经脉暗伤 -10% 影响） */
  getEffectiveAttackMult() {
    const injuryScale = this.meridianInjury ? 0.9 : 1.0;
    const rulerScale = (this.hasHeavyRuler && this.heavyRulerMode === 'wield') ? 1.22 : 1.0;
    return this.attackMult * injuryScale * rulerScale;
  }

  setGongfa(gongfaId) {
    if (gongfaId === 'fenjue') {
      this.gongfa = {
        id: 'fenjue',
        name: '《焚诀》',
        grade: '黄阶低级（可吞噬异火无限进化）',
        stageDesc: '当前未吞噬异火；魔兽山脉获紫火、塔戈尔吞青莲地心火后将一路进阶！'
      };
      globalEvents.emit('gongfaChanged', this.gongfa);
      globalEvents.emit('spawnEffect', { type: 'blast', x: this.x, y: this.y, radius: 140, color: '#ff6b81' });
    }
  }

  grantHeavyRuler() {
    this.hasHeavyRuler = true;
    this.heavyRulerMode = 'carry';
    globalEvents.emit('rulerChanged', { hasHeavyRuler: true, mode: this.heavyRulerMode });
  }

  toggleHeavyRulerMode() {
    if (!this.hasHeavyRuler) return false;
    this.heavyRulerMode = this.heavyRulerMode === 'carry' ? 'wield' : 'carry';
    globalEvents.emit('rulerChanged', { hasHeavyRuler: true, mode: this.heavyRulerMode });
    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - 32,
      text: this.heavyRulerMode === 'wield'
        ? '拔出玄重尺! 攻+22% · 范围+22 · 削韧×1.8'
        : '背负玄重尺! 负重修行 · 打坐+25% / 练功+30%',
      color: '#ffa502',
      size: 15
    });
    return true;
  }

  addBond(charId, delta = 10) {
    if (this.bonds[charId] === undefined) this.bonds[charId] = 0;
    this.bonds[charId] = Math.min(100, Math.max(0, this.bonds[charId] + delta));
    globalEvents.emit('bondChanged', { charId, value: this.bonds[charId] });
  }

  isRealmAtLeast(targetRealmId) {
    return isRealmAtLeast(this.realmId, targetRealmId);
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
    globalEvents.emit('playerExpChanged', this.getExpProgress());
    globalEvents.emit('spawnEffect', {
      type: 'blast',
      x: this.x,
      y: this.y,
      radius: 130,
      color: '#ffa502'
    });
  }

  getExpProgress() {
    const cfg = RealmsConfig[this.realmId] || RealmsConfig.qi_3;
    return {
      realmId: this.realmId,
      exp: Math.floor(this.cultivationExp),
      expToNext: cfg.expToNext || 0,
      nextRealmId: cfg.nextRealmId || null,
      ready: cfg.expToNext > 0 && this.cultivationExp >= cfg.expToNext
    };
  }

  gainExp(amount, sourceLabel = '') {
    if (!amount || amount <= 0) return;
    const cfg = RealmsConfig[this.realmId];
    if (!cfg || !cfg.nextRealmId) return;

    const wasReady = this.cultivationExp >= cfg.expToNext;
    this.cultivationExp = Math.min(cfg.expToNext * 2.5, this.cultivationExp + amount);
    const nowReady = this.cultivationExp >= cfg.expToNext;

    globalEvents.emit('playerExpChanged', this.getExpProgress());
    if (sourceLabel) {
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - 34,
        text: `+${Math.round(amount)} 修为${sourceLabel ? ` (${sourceLabel})` : ''}`,
        color: '#ffdd59',
        size: 15
      });
    }
    if (!wasReady && nowReady) {
      const nextCfg = RealmsConfig[cfg.nextRealmId];
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - 52,
        text: `修为圆满! 可在[C]人物页破境至【${nextCfg.title}】`,
        color: '#2ed573',
        size: 16
      });
    }
  }

  activateLiquidBuff(seconds = 90) {
    this.liquidBuffTimer = Math.max(this.liquidBuffTimer, seconds);
    globalEvents.emit('playerBuffChanged', {
      liquidBuffTimer: this.liquidBuffTimer,
      meridianInjury: this.meridianInjury
    });
  }

  setInjury(active = true) {
    this.meridianInjury = !!active;
    globalEvents.emit('playerBuffChanged', {
      liquidBuffTimer: this.liquidBuffTimer,
      meridianInjury: this.meridianInjury
    });
  }

  clearInjury() {
    if (!this.meridianInjury) return;
    this.meridianInjury = false;
    globalEvents.emit('playerBuffChanged', {
      liquidBuffTimer: this.liquidBuffTimer,
      meridianInjury: this.meridianInjury
    });
  }

  canBreakthrough(inventorySystem = null) {
    const cfg = RealmsConfig[this.realmId];
    if (!cfg || !cfg.nextRealmId) {
      return { ok: false, reason: '已达第一章巅峰境界（一星斗者）' };
    }
    if (this.cultivationExp < cfg.expToNext) {
      return {
        ok: false,
        reason: `修为尚未圆满 (${Math.floor(this.cultivationExp)} / ${cfg.expToNext})，可打坐吐纳、浸泡灵液或实战积攒`
      };
    }
    if (cfg.breakthroughItem && (!inventorySystem || !inventorySystem.hasItem(cfg.breakthroughItem, 1))) {
      return {
        ok: false,
        reason: cfg.breakthroughHint || '缺少突破必备丹药【聚气散】'
      };
    }
    return { ok: true, nextRealmId: cfg.nextRealmId };
  }

  attemptBreakthrough(inventorySystem = null) {
    const check = this.canBreakthrough(inventorySystem);
    if (!check.ok) return { ok: false, message: check.reason };

    const cfg = RealmsConfig[this.realmId];
    if (cfg.breakthroughItem && inventorySystem) {
      inventorySystem.removeItem(cfg.breakthroughItem, 1);
    }

    this.cultivationExp = Math.max(0, this.cultivationExp - cfg.expToNext);
    this.clearInjury();
    this.setRealm(check.nextRealmId, true);

    const nextCfg = RealmsConfig[check.nextRealmId];
    globalEvents.emit('realmBreakthrough', {
      fromRealmId: cfg.id,
      toRealmId: nextCfg.id,
      title: nextCfg.title
    });
    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - 38,
      text: nextCfg.id === 'douzhe_1' ? '凝气成旋 · 晋升一星斗者!' : `破境成功 · ${nextCfg.title}!`,
      color: '#ffa502',
      size: 21
    });

    return {
      ok: true,
      message: nextCfg.id === 'douzhe_1'
        ? '服用聚气散凝气成旋成功！正式踏入【一星斗者】！'
        : `引气破境成功！晋升至【${nextCfg.title}】！`,
      newRealmId: nextCfg.id
    };
  }

  // === 斗技四阶熟练度系统 ===
  getSkillMastery(skillId) {
    const exp = this.skillProficiency[skillId] || 0;
    let current = SKILL_MASTERY_TIERS[0];
    let next = SKILL_MASTERY_TIERS[1];
    for (let i = 0; i < SKILL_MASTERY_TIERS.length; i++) {
      if (exp >= SKILL_MASTERY_TIERS[i].minExp) {
        current = SKILL_MASTERY_TIERS[i];
        next = SKILL_MASTERY_TIERS[i + 1] || null;
      }
    }
    return {
      tier: current.tier,
      name: current.name,
      exp: Math.floor(exp),
      nextExp: next ? next.minExp : current.minExp,
      isMax: !next
    };
  }

  gainSkillProficiency(skillId, amount) {
    if (this.skillProficiency[skillId] === undefined || amount <= 0) return;
    const prevTier = this.getSkillMastery(skillId).tier;
    const rulerBonus = (this.hasHeavyRuler && this.heavyRulerMode === 'carry') ? 1.3 : 1.0;
    this.skillProficiency[skillId] = Math.min(300, this.skillProficiency[skillId] + Math.round(amount * rulerBonus));
    const nextInfo = this.getSkillMastery(skillId);
    globalEvents.emit('skillProficiencyChanged', { skillId, mastery: nextInfo });

    if (nextInfo.tier > prevTier) {
      const skillName = SkillsConfig[skillId] ? SkillsConfig[skillId].name : skillId;
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - 46,
        text: `【${skillName}】晋升${nextInfo.name}!`,
        color: '#00f0ff',
        size: 18
      });
      globalEvents.emit('spawnEffect', {
        type: 'blast',
        x: this.x,
        y: this.y,
        radius: 95,
        color: '#00f0ff'
      });
    }
  }

  startMeditating() {
    if (this.isDead || this.isMeditating) return;
    this.isMeditating = true;
    this.meditateAccum = 0;
    this.vx = 0;
    this.vy = 0;
    globalEvents.emit('meditationChanged', true);
    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - 28,
      text: this.liquidBuffTimer > 0 ? '盘膝吐纳中 (灵液温养×2)...' : '盘膝打坐吐纳中...',
      color: '#70a1ff',
      size: 16
    });
  }

  stopMeditating() {
    if (!this.isMeditating) return;
    this.isMeditating = false;
    this.meditateAccum = 0;
    globalEvents.emit('meditationChanged', false);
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

  revive(hpRatio = 1.0, douqiRatio = 1.0, applyInjury = false) {
    this.hp = Math.max(1, Math.round(this.maxHp * hpRatio));
    this.douqi = Math.round(this.maxDouqi * douqiRatio);
    this.soul = this.maxSoul;
    this.isDead = false;
    this.isMeditating = false;
    this.vx = 0;
    this.vy = 0;
    this.stunTimer = 0;
    this.iFrameTimer = 1.2;
    if (applyInjury) {
      this.setInjury(true);
    }
    globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
    globalEvents.emit('playerDouqiChanged', { douqi: this.douqi, maxDouqi: this.maxDouqi });
    globalEvents.emit('playerSoulChanged', { soul: this.soul, maxSoul: this.maxSoul });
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

    // 筑基灵液温养 buff 倒计时
    if (this.liquidBuffTimer > 0) {
      this.liquidBuffTimer = Math.max(0, this.liquidBuffTimer - dt);
      if (this.liquidBuffTimer === 0) {
        globalEvents.emit('playerBuffChanged', {
          liquidBuffTimer: 0,
          meridianInjury: this.meridianInjury
        });
      }
    }

    // 1. 无敌帧、缓冲与连招重置倒计时
    if (this.iFrameTimer > 0) {
      this.iFrameTimer -= dt;
      if (this.iFrameTimer <= 0) this.perfectDodgeTriggered = false;
    }
    if (this.attackBufferTimer > 0) this.attackBufferTimer -= dt;
    if (this.dashBufferTimer > 0) this.dashBufferTimer -= dt;
    if (this.parryWindowTimer > 0) this.parryWindowTimer = Math.max(0, this.parryWindowTimer - dt);
    if (this.parryCooldown > 0) this.parryCooldown = Math.max(0, this.parryCooldown - dt);
    if (this.parryCounterReadyTimer > 0) this.parryCounterReadyTimer = Math.max(0, this.parryCounterReadyTimer - dt);
    if (this.animSwingTimer > 0) this.animSwingTimer = Math.max(0, this.animSwingTimer - dt);
    if (this.parryFlashTimer > 0) this.parryFlashTimer = Math.max(0, this.parryFlashTimer - dt);
    if (this.combatFaceTimer > 0) this.combatFaceTimer = Math.max(0, this.combatFaceTimer - dt);
    for (let i = this.stepDust.length - 1; i >= 0; i--) {
      const d = this.stepDust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += dt * 7;
      d.life -= dt;
      if (d.life <= 0) this.stepDust.splice(i, 1);
    }
    for (let i = this.dashAfterimages.length - 1; i >= 0; i--) {
      this.dashAfterimages[i].life -= dt;
      if (this.dashAfterimages[i].life <= 0) this.dashAfterimages.splice(i, 1);
    }
    if (this.iFrameTimer > 0.08 && Math.hypot(this.vx || 0, this.vy || 0) > 120) {
      if (this.dashAfterimages.length === 0 || Math.hypot(this.x - this.dashAfterimages[0].x, this.y - this.dashAfterimages[0].y) > 18) {
        this.dashAfterimages.unshift({ x: this.x, y: this.y, angle: this.moveFacingAngle, life: 0.22, maxLife: 0.22 });
        if (this.dashAfterimages.length > 4) this.dashAfterimages.pop();
      }
    }

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboIndex = 0;
      }
    }

    // 2. 斗气与灵魂力自然回复
    if (this.douqi < this.maxDouqi) {
      const activeDouqiRegen = this.isMeditating ? 18 : this.douqiRegen;
      this.douqi = Math.min(this.maxDouqi, this.douqi + activeDouqiRegen * dt);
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

    // 5. 若处于打坐吐纳态：移动、闪避或出招立即收功起身
    const { dx, dy } = input.getMovementVector();
    const isMoving = dx !== 0 || dy !== 0;
    if (isMoving) {
      this.moveFacingAngle = Math.atan2(dy, dx);
      if (!this.isMeditating) {
        globalEvents.emit('playSfx', 'step');
        this.stepDustTimer -= dt;
        if (this.stepDustTimer <= 0) {
          this.stepDustTimer = this.isSprinting ? 0.14 : 0.22;
          const side = Math.random() > 0.5 ? 6 : -6;
          this.stepDust.push({
            x: this.x + side - Math.cos(this.moveFacingAngle) * 8,
            y: this.y + 11 - Math.sin(this.moveFacingAngle) * 3,
            vx: -Math.cos(this.moveFacingAngle) * 18 + (Math.random() - 0.5) * 16,
            vy: -Math.random() * 14 - 4,
            r: this.isSprinting ? 4.8 : 3.4,
            life: 0.32,
            maxLife: 0.32
          });
          if (this.stepDust.length > 14) this.stepDust.shift();
        }
      }
    }
    if (this.isMeditating) {
      if (isMoving || input.mouse.leftJustPressed || input.isActionJustPressed('dash')) {
        this.stopMeditating();
      } else {
        this.meditateVisualPhase += dt * 3.5;
        this.meditateAccum += dt;
        // 每 1.0 秒结算一次打坐收益：回血、治愈暗伤、涨修为
        if (this.meditateAccum >= 1.0) {
          this.meditateAccum -= 1.0;
          if (this.meridianInjury) {
            this.clearInjury();
            globalEvents.emit('spawnDamageText', {
              x: this.x,
              y: this.y - 30,
              text: '吐纳调息 · 经脉暗伤已愈!',
              color: '#2ed573',
              size: 16
            });
          }
          if (this.hp < this.maxHp) {
            this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.16));
            globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
          }
          this.gainDouqi(18);
          this.gainSoul(10);
          const baseRate = this.liquidBuffTimer > 0 ? 24 : 12;
          const expRate = (this.hasHeavyRuler && this.heavyRulerMode === 'carry') ? Math.round(baseRate * 1.25) : baseRate;
          this.gainExp(expRate, this.liquidBuffTimer > 0 ? '灵液吐纳' : '吐纳');
        }
        this.vx = 0;
        this.vy = 0;
        return;
      }
    }

    // 6. 收集输入缓冲
    if (input.isActionJustPressed('dash')) {
      this.dashBufferTimer = 0.15;
    }
    if (input.mouse.leftJustPressed) {
      this.attackBufferTimer = 0.15;
    }

    // 7. 身法闪避 (Space，支持缓冲)
    if (this.dashBufferTimer > 0 && this.isSkillUnlocked('space') && this.cooldowns.space <= 0) {
      this.dashBufferTimer = 0;
      this._performDash(input);
    }

    // 7.5 右键格挡 / 完美弹反（受击前 0.22s 按下触发零伤化劲弹反）
    if (input.mouse.rightJustPressed && !this.isStunned() && this.douqi >= 2) {
      if (this.isMeditating) this.stopMeditating();
      if (this.parryCooldown <= 0) {
        this.parryWindowTimer = 0.22;
        this.parryCooldown = 0.38;
      }
    }
    this.isBlocking = !!(input.mouse.rightDown && !this.isStunned() && this.douqi >= 2);
    if (this.isBlocking) {
      this.consumeDouqi(5 * dt);
      this.chargeTimer = 0;
      this.isCharging = false;
    }

    // 8. 常规平滑移动（格挡/蓄力时减速，支持按住 Shift 奔跑疾行）
    this.isSprinting = isMoving && input.isActionDown('sprint') && !this.isStunned() && !this.isBlocking && !this.isCharging;
    const weightMult = (this.hasHeavyRuler && this.heavyRulerMode === 'carry') ? 0.90 : 1.0;
    const stanceMult = this.isBlocking ? 0.55 : (this.isCharging ? 0.62 : 1.0);
    const moveSpeed = (this.isSprinting ? this.speed * this.sprintMultiplier : this.speed) * weightMult * stanceMult;
    if (!this.isStunned()) {
      if (isMoving) {
        this.vx += (dx * moveSpeed - this.vx) * 14 * dt;
        this.vy += (dy * moveSpeed - this.vy) * 14 * dt;
      }
    }

    // 更新基础物理位移
    this.updatePhysics(dt);

    // 9. 普攻三连 / 弹反派生反击 / 左键长按蓄力重击
    if (!this.isStunned() && !this.isBlocking) {
      // 9a. 轻按左键：若处于弹反反击窗口直接派生【重尺反震/化劲反击】，否则零延迟打出常规连击
      if (this.attackBufferTimer > 0 && this.cooldowns.attack <= 0) {
        this.attackBufferTimer = 0;
        if (this.parryCounterReadyTimer > 0) {
          this.parryCounterReadyTimer = 0;
          this._performParryCounter();
        } else {
          this._performBasicAttack();
        }
      }

      // 9b. 按住左键超过 0.18s 进入蓄力态，满 0.42s 松开（或满 0.78s 自动释放）打出蓄力重劈/碎石掌
      if (input.mouse.leftDown) {
        this.chargeTimer += dt;
        if (this.chargeTimer >= 0.18) {
          this.isCharging = true;
        }
        if (this.chargeTimer >= 0.78 && this.cooldowns.attack <= 0) {
          this._performChargedAttack();
          this.chargeTimer = 0;
          this.isCharging = false;
        }
      } else if (input.mouse.leftJustReleased) {
        if (this.chargeTimer >= 0.42) {
          this._performChargedAttack();
        }
        this.chargeTimer = 0;
        this.isCharging = false;
      } else {
        this.chargeTimer = 0;
        this.isCharging = false;
      }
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

    globalEvents.emit('playerDash', { x: this.x, y: this.y });
    globalEvents.emit('skillCast', { skillId: 'space', duration: cfg.cooldown });
    globalEvents.emit('spawnEffect', {
      type: 'dashTrail',
      x: this.x,
      y: this.y,
      angle: Math.atan2(dy, dx),
      color: 'rgba(255, 71, 87, 0.7)'
    });
  }

  playSkillAnimation(style, duration = 0.38) {
    this.animAttackStyle = style;
    this.animSwingDuration = duration;
    this.animSwingTimer = duration;
    this.combatFaceTimer = Math.max(this.combatFaceTimer || 0, duration + 0.16);
  }

  _performBasicAttack() {
    const cfg = SkillsConfig.attack;
    const step = cfg.steps[this.comboIndex];
    this.cooldowns.attack = cfg.cooldown;
    this.animSwingDuration = 0.28;
    this.animSwingTimer = 0.28;
    this.animComboStep = this.comboIndex;
    this.animAttackStyle = ['combo_1', 'combo_2', 'combo_3'][this.comboIndex] || 'combo_1';

    if (step.lunge) {
      this.applyImpulse(Math.cos(this.aimAngle) * step.lunge, Math.sin(this.aimAngle) * step.lunge);
    }

    globalEvents.emit('playerAttack', {
      stepIndex: this.comboIndex,
      stepConfig: step,
      x: this.x,
      y: this.y,
      angle: this.aimAngle
    });

    this.comboIndex = (this.comboIndex + 1) % cfg.comboCount;
    this.comboResetTimer = 0.85;
  }

  _performChargedAttack() {
    const isWielding = this.hasHeavyRuler && this.heavyRulerMode === 'wield';
    this.cooldowns.attack = 0.42;
    this.animSwingDuration = 0.38;
    this.animSwingTimer = 0.38;
    this.animComboStep = 2;
    this.animAttackStyle = 'heavy';
    this.iFrameTimer = Math.max(this.iFrameTimer, isWielding ? 0.18 : 0.10);
    this.applyImpulse(Math.cos(this.aimAngle) * 260, Math.sin(this.aimAngle) * 260);

    globalEvents.emit('playerAttack', {
      stepIndex: 2,
      isCharged: true,
      isHeavy: true,
      stepConfig: {
        damage: isWielding ? 54 : 44,
        range: isWielding ? 112 : 94,
        angleArc: isWielding ? Math.PI * 0.92 : Math.PI * 0.72,
        knockback: isWielding ? 540 : 420,
        poiseDamage: isWielding ? 68 : 48,
        douqiGain: 22,
        hitstop: 6,
        screenShake: 12
      },
      x: this.x,
      y: this.y,
      angle: this.aimAngle
    });

    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - 30,
      text: isWielding ? '玄重尺·重劈!' : '碎石掌·蓄力!',
      color: isWielding ? '#ffa502' : '#70a1ff',
      size: 16
    });
  }

  _performParryCounter() {
    const isWielding = this.hasHeavyRuler && this.heavyRulerMode === 'wield';
    this.cooldowns.attack = 0.35;
    this.animSwingDuration = 0.34;
    this.animSwingTimer = 0.34;
    this.animComboStep = 2;
    this.animAttackStyle = 'parry';
    this.iFrameTimer = Math.max(this.iFrameTimer, 0.22);
    this.applyImpulse(Math.cos(this.aimAngle) * 320, Math.sin(this.aimAngle) * 320);

    globalEvents.emit('playerAttack', {
      stepIndex: 2,
      isParryCounter: true,
      isHeavy: true,
      stepConfig: {
        damage: isWielding ? 62 : 48,
        range: isWielding ? 118 : 96,
        angleArc: Math.PI,
        knockback: 620,
        poiseDamage: isWielding ? 78 : 56,
        douqiGain: 26,
        hitstop: 7,
        screenShake: 14
      },
      x: this.x,
      y: this.y,
      angle: this.aimAngle
    });

    globalEvents.emit('spawnDamageText', {
      x: this.x,
      y: this.y - 34,
      text: isWielding ? '重尺反震!!' : '化劲反击!!',
      color: '#ffd32a',
      size: 18
    });
  }

  takeDamage(amount, attacker = null) {
    if (this.isDead) return { parried: false, blocked: false };
    if (this.isMeditating) this.stopMeditating();

    // 1. 闪避无敌帧 -> 极限闪避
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
      return { parried: false, blocked: false, dodged: true };
    }

    // 2. 右键完美弹反 / 玄重尺化劲 (0.22s 窗口)
    if (this.parryWindowTimer > 0) {
      this.parryWindowTimer = 0;
      this.parryCounterReadyTimer = 1.6;
      this.parryFlashTimer = 0.28;
    this.combatFaceTimer = 0.36;
    globalEvents.emit('playerParry');
      this.iFrameTimer = 0.24;
      this.gainDouqi(30);
      this.gainSoul(12);
      globalEvents.emit('triggerSlowMo', { duration: 0.13, scale: 0.25 });
      globalEvents.emit('triggerScreenShake', 11);
      globalEvents.emit('spawnEffect', {
        type: 'blast',
        x: this.x,
        y: this.y,
        radius: 95,
        color: '#ffd32a'
      });
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - 30,
        text: this.hasHeavyRuler && this.heavyRulerMode === 'wield' ? '玄重尺·完美弹反!! [左键反震]' : '完美化劲弹反!! +30斗气',
        color: '#ffd32a',
        size: 18
      });

      if (attacker && !attacker.isDead) {
        attacker.stunTimer = Math.max(attacker.stunTimer || 0, 1.0);
        attacker.isWindingUp = false;
        attacker.chargeState = 'idle';
        attacker.chargeChainRemaining = 0;
        if (typeof attacker.addDarkForceMark === 'function') {
          attacker.addDarkForceMark(2);
        }
        const pushAngle = Math.atan2(attacker.y - this.y, attacker.x - this.x);
        if (typeof attacker.applyImpulse === 'function') {
          attacker.applyImpulse(Math.cos(pushAngle) * 380, Math.sin(pushAngle) * 380);
        }
        if (typeof attacker.takeDamage === 'function') {
          attacker.takeDamage(Math.round(14 * this.getEffectiveAttackMult()), false, '#ffd32a', 48, true);
        }
      }
      return { parried: true, blocked: false };
    }

    // 3. 常规按住右键格挡（斗气纱衣/横尺减伤 65%）
    if (this.isBlocking && this.douqi >= 4) {
      this.consumeDouqi(6);
      const reduced = Math.max(1, Math.round(amount * 0.35));
      this.hp = Math.max(0, this.hp - reduced);
      this.hitFlashTimer = 0.08;
      globalEvents.emit('playerBlock', { x: this.x, y: this.y, reduced });
      globalEvents.emit('playerHpChanged', { hp: this.hp, maxHp: this.maxHp });
      globalEvents.emit('triggerScreenShake', 3);
      globalEvents.emit('spawnDamageText', {
        x: this.x,
        y: this.y - 22,
        text: `斗气格挡 -${reduced}`,
        color: '#70a1ff',
        size: 15
      });
      if (this.hp <= 0) {
        this.isDead = true;
        globalEvents.emit('playerDied');
      }
      return { parried: false, blocked: true };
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
    return { parried: false, blocked: false };
  }

  draw(ctx) {
    if (this.isDead) return;
    ctx.save();

    // 打坐吐纳聚气光环
    if (this.isMeditating) {
      const pulse = 26 + Math.sin(this.meditateVisualPhase) * 6;
      ctx.strokeStyle = this.liquidBuffTimer > 0 ? 'rgba(46, 213, 115, 0.85)' : 'rgba(112, 161, 255, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = this.liquidBuffTimer > 0 ? 'rgba(46, 213, 115, 0.14)' : 'rgba(112, 161, 255, 0.12)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulse, 0, Math.PI * 2);
      ctx.fill();
    }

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

    // 经脉暗伤淡红警示虚圈
    if (this.meridianInjury) {
      ctx.strokeStyle = 'rgba(255, 71, 87, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 蓄力重击进度光环（左键长按）
    if (this.isCharging && this.chargeTimer >= 0.18) {
      const pct = Math.min(1, (this.chargeTimer - 0.18) / 0.24);
      const ready = this.chargeTimer >= 0.42;
      ctx.strokeStyle = ready ? '#ffd32a' : '#70a1ff';
      ctx.lineWidth = ready ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }

    // 弹反成功后的反击就绪金环
    if (this.parryCounterReadyTimer > 0) {
      ctx.strokeStyle = '#ffd32a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 格挡与弹反斗气护罩已交由 SpriteRenderer 柔和径向光晕绘制，移除生硬线条

    // 脚底迈步扬尘粒子
    for (const d of this.stepDust) {
      const a = (d.life / d.maxLife) * 0.42;
      ctx.fillStyle = `rgba(215, 200, 175, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 闪避残影（2.5D 人形青光残影）
    const weaponMode = (this.hasHeavyRuler && !this.isMeditating)
      ? (this.heavyRulerMode === 'wield' ? 'ruler_wield' : 'ruler_carry')
      : null;
    for (const ghost of this.dashAfterimages) {
      drawCharacterModel(ctx, {
        spriteKey: 'xiaoyan',
        isGhost: true,
        x: ghost.x,
        y: ghost.y,
        facingAngle: ghost.angle,
        robeColor: '#00d2ff',
        robeDark: '#0984e3',
        trimColor: '#74b9ff',
        hairColor: '#00d2ff',
        skinColor: '#74b9ff',
        pose: 'dash',
        hasHeavyRuler: this.hasHeavyRuler,
        weapon: weaponMode,
        alpha: (ghost.life / ghost.maxLife) * 0.35
      });
    }

    // 2.5D 萧炎直立骨骼动作模型（黑金劲装 + 高马尾 + 完整动作状态机 + 玄重尺挥砍）
    const speedMag = Math.hypot(this.vx || 0, this.vy || 0);
    const isMoving = speedMag > 15;
    let pose = 'idle';
    let poseProgress = 0;
    if (this.isMeditating) {
      pose = 'meditate';
    } else if (this.parryFlashTimer > 0) {
      pose = 'parry';
      poseProgress = 1 - this.parryFlashTimer / 0.28;
    } else if (this.animSwingTimer > 0) {
      pose = 'attack';
      poseProgress = 1 - this.animSwingTimer / Math.max(0.01, this.animSwingDuration);
    } else if (this.isCharging && this.chargeTimer > 0.08) {
      pose = 'charge';
      poseProgress = Math.min(1, this.chargeTimer / 0.42);
    } else if (this.isBlocking) {
      pose = 'block';
    } else if (this.iFrameTimer > 0.08 && speedMag > 120) {
      pose = 'dash';
    } else if (isMoving && this.isSprinting) {
      pose = 'sprint';
    } else if (isMoving) {
      pose = 'walk';
    }

    // 脚底地面微弱金色朝向标（贴地绘制于脚下，绝不遮挡人物本体）
    if (!this.isMeditating) {
      const footY = this.y + 11;
      const tipX = this.x + Math.cos(this.aimAngle) * 28;
      const tipY = footY + Math.sin(this.aimAngle) * 11;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 205, 86, 0.52)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.x, footY, 22, 8.5, 0, this.aimAngle - 0.55, this.aimAngle + 0.55);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 211, 42, 0.72)';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const visualFacing = (this.combatFaceTimer > 0 || this.isCharging || this.isBlocking || this.parryFlashTimer > 0)
      ? this.aimAngle
      : this.moveFacingAngle;

    drawCharacterModel(ctx, {
      spriteKey: 'xiaoyan',
      x: this.x,
      y: this.y,
      facingAngle: visualFacing,
      robeColor: '#1b1f2a',
      robeDark: '#12151d',
      trimColor: '#ffa502',
      sashColor: '#c0392b',
      hairColor: '#111318',
      isMoving,
      isSprinting: this.isSprinting,
      isHitFlash: this.hitFlashTimer > 0,
      hasHeavyRuler: this.hasHeavyRuler,
      weapon: weaponMode,
      pose,
      poseProgress,
      comboStep: this.animComboStep,
      attackStyle: this.animAttackStyle,
      auraColor: this.parryCounterReadyTimer > 0
        ? 'rgba(255, 211, 42, 0.85)'
        : (this.isCharging && this.chargeTimer >= 0.42 ? 'rgba(255, 159, 26, 0.9)' : null)
    });

    // 已移除旧版穿身白线，朝向改由脚底贴地金色弧标指示

    ctx.restore();
  }
}
