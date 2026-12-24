import { ItemsConfig } from '../data/items.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 纳戒背包与快捷道具栏系统 (InventorySystem)
 * 统一管理金币、丹药灵液、炼药灵材、斗技卷轴与关键信物，并保持旧接口完全兼容
 */
export class InventorySystem {
  constructor() {
    this.coins = 50;
    this.items = {
      potion_hp: 2,
      soul_dew: 1
    };

    this.potionCooldown = 0;
    this.potionMaxCooldown = 8.0;

    // UI 快捷槽元素
    this.potionSlotEl = document.getElementById('item-potion-slot');
    this.potionCountEl = document.getElementById('item-potion-count');
    this.potionCooldownEl = document.getElementById('item-potion-cd');
    this.coinCountEl = document.getElementById('hud-coin-count');

    this._bindEvents();
    this._updateUI();
  }

  // 兼容旧代码中的 inventorySystem.potions 读写
  get potions() {
    return this.getCount('potion_hp');
  }

  set potions(val) {
    this.items.potion_hp = Math.max(0, Math.floor(val || 0));
    this._updateUI();
  }

  // 兼容旧代码中的 inventorySystem.herbs 读取
  get herbs() {
    return {
      herb_ziye: this.getCount('herb_ziye'),
      herb_xisui: this.getCount('herb_xisui'),
      wood_core_1: this.getCount('wood_core_1')
    };
  }

  set herbs(obj) {
    if (!obj) return;
    if (typeof obj.herb_ziye === 'number') this.items.herb_ziye = Math.max(0, obj.herb_ziye);
    if (typeof obj.herb_xisui === 'number') this.items.herb_xisui = Math.max(0, obj.herb_xisui);
    if (typeof obj.wood_core_1 === 'number') this.items.wood_core_1 = Math.max(0, obj.wood_core_1);
    this._updateUI();
  }

  _bindEvents() {
    globalEvents.on('propDestroyed', (prop) => {
      if (prop.dropItem === 'coin') {
        const gain = Math.floor(Math.random() * 15) + 15;
        this.addCoins(gain);
        globalEvents.emit('spawnDamageText', { x: prop.x, y: prop.y - 15, text: `+${gain} 金币`, color: '#ffa502' });
      } else if (prop.dropItem === 'potion_hp') {
        this.addItem('potion_hp', 1, false);
        globalEvents.emit('spawnDamageText', { x: prop.x, y: prop.y - 15, text: '+1 回春散', color: '#2ed573' });
      }
    });
  }

  getCount(itemId) {
    return this.items[itemId] || 0;
  }

  hasItem(itemId, count = 1) {
    return this.getCount(itemId) >= count;
  }

  addItem(itemId, count = 1, showText = false, x = 0, y = 0) {
    if (!itemId || count <= 0) return;
    this.items[itemId] = (this.items[itemId] || 0) + count;
    const cfg = ItemsConfig[itemId];
    if (showText && cfg) {
      globalEvents.emit('spawnDamageText', {
        x,
        y: y - 20,
        text: `获得 ${cfg.name} ×${count}`,
        color: '#2ed573',
        size: 16
      });
    }
    this._updateUI();
    globalEvents.emit('inventoryChanged', this);
  }

  removeItem(itemId, count = 1) {
    if (!this.hasItem(itemId, count)) return false;
    this.items[itemId] -= count;
    if (this.items[itemId] <= 0) {
      delete this.items[itemId];
    }
    this._updateUI();
    globalEvents.emit('inventoryChanged', this);
    return true;
  }

  listItemsByCategory(category = null) {
    const list = [];
    for (const [id, count] of Object.entries(this.items)) {
      if (count <= 0) continue;
      const cfg = ItemsConfig[id];
      if (!cfg) continue;
      if (category && cfg.category !== category) continue;
      list.push({ ...cfg, count });
    }
    return list;
  }

  getDiscountedPrice(basePrice) {
    return this.hasItem('mittel_vip_card', 1) ? Math.round(basePrice * 0.8) : basePrice;
  }

  addCoins(amount) {
    this.coins = Math.max(0, this.coins + amount);
    this._updateUI();
    globalEvents.emit('inventoryChanged', this);
  }

  spendCoins(amount) {
    if (this.coins < amount) return false;
    this.coins -= amount;
    this._updateUI();
    globalEvents.emit('inventoryChanged', this);
    return true;
  }

  addPotions(amount) {
    this.addItem('potion_hp', amount, false);
  }

  addHerb(herbId, x = 0, y = 0) {
    this.addItem(herbId, 1, true, x, y);
  }

  update(dt, input, player) {
    if (this.potionCooldown > 0) {
      this.potionCooldown = Math.max(0, this.potionCooldown - dt);
      if (this.potionCooldownEl) {
        const pct = (this.potionCooldown / this.potionMaxCooldown) * 100;
        this.potionCooldownEl.style.height = `${pct}%`;
      }
    } else if (this.potionCooldownEl) {
      this.potionCooldownEl.style.height = '0%';
    }

    // 按 [1] 快捷服用回春散
    if (input.isActionJustPressed('potion') && player && !player.isDead) {
      this.usePotion(player);
    }
  }

  usePotion(player) {
    if (!this.hasItem('potion_hp', 1)) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '无可用回春散!', color: '#a4b0be' });
      return false;
    }
    if (this.potionCooldown > 0) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '回春散冷却中...', color: '#a4b0be' });
      return false;
    }
    if (player.hp >= player.maxHp && !player.meridianInjury) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '气血已盈满!', color: '#2ed573' });
      return false;
    }

    this.removeItem('potion_hp', 1);
    this.potionCooldown = this.potionMaxCooldown;
    const heal = ItemsConfig.potion_hp.healAmount;
    player.hp = Math.min(player.maxHp, player.hp + heal);
    const clearedInjury = player.meridianInjury;
    if (clearedInjury) {
      player.clearInjury();
    }

    globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
    globalEvents.emit('spawnDamageText', {
      x: player.x,
      y: player.y - 25,
      text: clearedInjury ? `+${heal} 气血 · 暗伤已愈!` : `+${heal} 气血恢复!`,
      color: '#2ed573',
      size: 19
    });
    globalEvents.emit('spawnEffect', {
      type: 'blast',
      x: player.x,
      y: player.y,
      radius: 60,
      color: 'rgba(46, 213, 115, 0.75)'
    });

    this._updateUI();
    return true;
  }

  /**
   * 在纳戒菜单中使用丹药、灵液或研习斗技卷轴
   * 返回 { ok, message }
   */
  useItemFromBag(itemId, player) {
    const cfg = ItemsConfig[itemId];
    if (!cfg || !this.hasItem(itemId, 1)) {
      return { ok: false, message: '纳戒中缺少该物品' };
    }

    if (itemId === 'potion_hp' || itemId === 'blood_clot_powder') {
      if (player.hp >= player.maxHp && !player.meridianInjury) {
        return { ok: false, message: `气血已满且无经脉暗伤，无需服用${cfg.name}` };
      }
      this.removeItem(itemId, 1);
      player.hp = Math.min(player.maxHp, player.hp + cfg.healAmount);
      const cleared = player.meridianInjury;
      if (cleared) player.clearInjury();
      globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
      return { ok: true, message: cleared ? `服用${cfg.name}：恢复 ${cfg.healAmount} 气血并治愈【经脉暗伤】` : `服用${cfg.name}：恢复 ${cfg.healAmount} 气血` };
    }

    if (itemId === 'heavy_ruler') {
      player.toggleHeavyRulerMode();
      return {
        ok: true,
        message: player.heavyRulerMode === 'wield'
          ? '已拔出【玄重尺】进入持尺重劈姿态！'
          : '已背负【玄重尺】进入负重修炼姿态（打坐+25%/练功+30%）！'
      };
    }

    if (itemId === 'soul_dew') {
      if (player.soul >= player.maxSoul) {
        return { ok: false, message: '灵魂力已盈满，无需服用凝神露' };
      }
      this.removeItem('soul_dew', 1);
      player.gainSoul(cfg.soulAmount);
      return { ok: true, message: `识海澄明，恢复 ${cfg.soulAmount} 点灵魂力` };
    }

    if (itemId === 'foundation_liquid') {
      this.removeItem('foundation_liquid', 1);
      player.gainExp(cfg.expAmount, '浸泡筑基灵液');
      player.activateLiquidBuff(cfg.buffDuration);
      return { ok: true, message: `吸收筑基灵液：+${cfg.expAmount} 修为，获得 90 秒【灵液温养】(打坐效率×2)` };
    }

    if (itemId === 'qi_pill') {
      if (player.realmId !== 'qi_9') {
        return { ok: false, message: '需先修炼至【斗之气：九段】圆满，方可服用聚气散凝聚斗之气旋！' };
      }
      const res = player.attemptBreakthrough(this);
      return res;
    }

    if (cfg.category === 'scroll' && cfg.skillId) {
      if (player.isSkillUnlocked(cfg.skillId)) {
        return { ok: false, message: `你已领悟该斗技，可前往【斗技阁】进入灵台磨砺熟练度` };
      }
      globalEvents.emit('closeGameMenu');
      globalEvents.emit('startCultivation', {
        skillId: cfg.skillId,
        mode: 'learn',
        onComplete: ({ skillId, bonusMastery }) => {
          this.removeItem(itemId, 1);
          player.unlockSkill(skillId);
          if (typeof player.recordSkillUse === 'function') {
            for (let k = 0; k < Math.max(1, Math.round((bonusMastery || 5) / 5)); k++) {
              player.recordSkillUse(skillId);
            }
          }
          globalEvents.emit('spawnDamageText', {
            x: player.x, y: player.y - 54,
            text: `参悟大成 · 领悟【${cfg.name.replace('卷轴', '').trim()}】!`,
            color: '#ffd32a', isCrit: true
          });
        }
      });
      return { ok: true, message: `已开启灵台参悟【${cfg.name.replace('卷轴', '').trim()}】...` };
    }

    return { ok: false, message: '该物品无法直接使用' };
  }

  _updateUI() {
    if (this.coinCountEl) this.coinCountEl.innerText = this.coins;
    if (this.potionCountEl) this.potionCountEl.innerText = this.getCount('potion_hp');
  }
}
