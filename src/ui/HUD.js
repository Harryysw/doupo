import { globalEvents } from '../core/EventBus.js';

/**
 * 玩家状态与技能栏 HUD 控制器
 */
export class HUD {
  constructor() {
    this.hpBarEl = document.getElementById('player-hp-bar');
    this.hpTextEl = document.getElementById('player-hp-text');
    this.douqiTextEl = document.getElementById('player-douqi-text');

    // Boss HUD
    this.bossHudEl = document.getElementById('boss-hud');
    this.bossNameEl = document.getElementById('boss-name');
    this.bossHpFillEl = document.getElementById('boss-hp-fill');
    this.bossPoiseFillEl = document.getElementById('boss-poise-fill');

    // 技能槽位映射
    this.skillSlots = {
      attack: document.getElementById('skill-attack'),
      space: document.getElementById('skill-space'),
      q: document.getElementById('skill-q'),
      e: document.getElementById('skill-e'),
      r: document.getElementById('skill-r')
    };

    this.activeCooldowns = new Map();

    this._bindEvents();
  }

  _bindEvents() {
    // 监听主角血量
    globalEvents.on('playerHpChanged', ({ hp, maxHp }) => {
      const pct = Math.max(0, (hp / maxHp) * 100);
      if (this.hpBarEl) this.hpBarEl.style.width = `${pct}%`;
      if (this.hpTextEl) this.hpTextEl.innerText = `${Math.ceil(hp)} / ${maxHp}`;
    });

    // 监听主角境界文字
    globalEvents.on('douqiTitleChanged', (title) => {
      if (this.douqiTextEl) this.douqiTextEl.innerText = title;
    });

    // 监听技能解锁
    globalEvents.on('skillUnlocked', (skillId) => {
      const slot = this.skillSlots[skillId];
      if (slot) {
        slot.classList.remove('locked');
        slot.classList.add('ready');
      }
    });

    // 监听技能施放与CD转圈
    globalEvents.on('skillCast', ({ skillId, duration }) => {
      this.activeCooldowns.set(skillId, { remaining: duration, total: duration });
      const slot = this.skillSlots[skillId];
      if (slot) {
        slot.classList.remove('ready');
        slot.classList.add('cooldown');
      }
    });

    // 监听 Boss 状态
    globalEvents.on('bossSpawned', ({ name, hp, maxHp, poise, maxPoise }) => {
      if (this.bossHudEl) this.bossHudEl.classList.remove('hidden');
      if (this.bossNameEl) this.bossNameEl.innerText = name;
      this._updateBossBars(hp, maxHp, poise, maxPoise);
    });

    globalEvents.on('bossHpChanged', ({ hp, maxHp }) => {
      if (this.bossHpFillEl) {
        this.bossHpFillEl.style.width = `${Math.max(0, (hp / maxHp) * 100)}%`;
      }
    });

    globalEvents.on('bossPoiseChanged', ({ poise, maxPoise }) => {
      if (this.bossPoiseFillEl) {
        this.bossPoiseFillEl.style.width = `${Math.max(0, (poise / maxPoise) * 100)}%`;
      }
    });

    globalEvents.on('bossDied', () => {
      if (this.bossHudEl) this.bossHudEl.classList.add('hidden');
    });
  }

  _updateBossBars(hp, maxHp, poise, maxPoise) {
    if (this.bossHpFillEl) {
      this.bossHpFillEl.style.width = `${Math.max(0, (hp / maxHp) * 100)}%`;
    }
    if (this.bossPoiseFillEl) {
      this.bossPoiseFillEl.style.width = `${Math.max(0, (poise / maxPoise) * 100)}%`;
    }
  }

  update(dt) {
    // 更新技能 CD 遮罩
    for (const [skillId, data] of this.activeCooldowns.entries()) {
      data.remaining -= dt;
      const slot = this.skillSlots[skillId];
      const overlay = slot ? slot.querySelector('.cooldown-overlay') : null;

      if (data.remaining <= 0) {
        this.activeCooldowns.delete(skillId);
        if (slot) {
          slot.classList.remove('cooldown');
          slot.classList.add('ready');
        }
        if (overlay) overlay.style.height = '0%';
      } else {
        if (overlay) {
          const pct = (data.remaining / data.total) * 100;
          overlay.style.height = `${pct}%`;
        }
      }
    }
  }
}
