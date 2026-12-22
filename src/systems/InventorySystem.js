import { ItemsConfig } from '../data/items.config.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 背包与道具快捷栏系统
 * 管理金币收支、药材储备、药品消耗与 [1] 快捷吃药
 */
export class InventorySystem {
  constructor() {
    this.coins = 50;
    this.potions = 2; // 初始赠送2瓶回春散
    this.herbs = {
      herb_ziye: 0,
      herb_xisui: 0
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

  _bindEvents() {
    globalEvents.on('propDestroyed', (prop) => {
      if (prop.dropItem === 'coin') {
        const gain = Math.floor(Math.random() * 15) + 15;
        this.addCoins(gain);
        globalEvents.emit('spawnDamageText', { x: prop.x, y: prop.y - 15, text: `+${gain} 金币`, color: '#ffa502' });
      } else if (prop.dropItem === 'potion_hp') {
        this.addPotions(1);
        globalEvents.emit('spawnDamageText', { x: prop.x, y: prop.y - 15, text: '+1 回春散', color: '#2ed573' });
      }
    });
  }

  addCoins(amount) {
    this.coins += amount;
    this._updateUI();
  }

  spendCoins(amount) {
    if (this.coins < amount) return false;
    this.coins -= amount;
    this._updateUI();
    return true;
  }

  addPotions(amount) {
    this.potions += amount;
    this._updateUI();
  }

  addHerb(herbId, x = 0, y = 0) {
    if (this.herbs[herbId] !== undefined) {
      this.herbs[herbId]++;
      const cfg = ItemsConfig[herbId];
      globalEvents.emit('spawnDamageText', {
        x,
        y: y - 20,
        text: `获得药材: ${cfg ? cfg.name : herbId}`,
        color: '#2ed573',
        size: 16
      });
      this._updateUI();
    }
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

    // 按 [1] 快捷吃药
    if (input.isActionJustPressed('potion') && player && !player.isDead) {
      this.usePotion(player);
    }
  }

  usePotion(player) {
    if (this.potions <= 0) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '无可用回春散!', color: '#a4b0be' });
      return;
    }
    if (this.potionCooldown > 0) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '回春散冷却中...', color: '#a4b0be' });
      return;
    }
    if (player.hp >= player.maxHp) {
      globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 20, text: '气血已盈满!', color: '#2ed573' });
      return;
    }

    this.potions--;
    this.potionCooldown = this.potionMaxCooldown;
    const heal = ItemsConfig.potion_hp.healAmount;
    player.hp = Math.min(player.maxHp, player.hp + heal);

    globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
    globalEvents.emit('spawnDamageText', { x: player.x, y: player.y - 25, text: `+${heal} 气血恢复!`, color: '#2ed573', size: 20 });
    globalEvents.emit('spawnEffect', {
      type: 'blast',
      x: player.x,
      y: player.y,
      radius: 60,
      color: 'rgba(46, 213, 115, 0.75)'
    });

    this._updateUI();
  }

  _updateUI() {
    if (this.coinCountEl) this.coinCountEl.innerText = this.coins;
    if (this.potionCountEl) this.potionCountEl.innerText = this.potions;
  }
}
