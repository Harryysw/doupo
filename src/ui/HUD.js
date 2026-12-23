import { globalEvents } from '../core/EventBus.js';

/**
 * 玩家状态、斗气槽、技能栏与自定义键位角标 HUD 控制器
 */
export class HUD {
  constructor(settingsManager = null) {
    this.settingsManager = settingsManager;

    this.hpBarEl = document.getElementById('player-hp-bar');
    this.hpTextEl = document.getElementById('player-hp-text');
    this.douqiBarEl = document.getElementById('player-douqi-bar');
    this.douqiTextEl = document.getElementById('player-douqi-text');
    this.soulBarEl = document.getElementById('player-soul-bar');
    this.soulTextEl = document.getElementById('player-soul-text');
    this.realmBadgeEl = document.getElementById('player-realm-badge');
    this.soulTierEl = document.getElementById('player-soul-tier');
    this.statusBadgeEl = document.getElementById('hud-status-badge');
    this.interactKeyTagEl = document.querySelector('#interaction-prompt .key-tag');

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
    this.potionSlotEl = document.getElementById('item-potion-slot');

    this.yaolaoBannerEl = document.getElementById('yaolao-voice-banner');
    this.yaolaoTextEl = document.getElementById('yaolao-voice-text');
    this.yaolaoVoiceTimer = 0;
    this.yaolaoCooldown = 0;

    this.duelBannerEl = document.getElementById('duel-intro-banner');
    this.duelSubEl = document.getElementById('duel-banner-sub');
    this.duelLeftEl = document.getElementById('duel-banner-left');
    this.duelRightEl = document.getElementById('duel-banner-right');
    this.duelHintEl = document.getElementById('duel-banner-hint');
    this.duelBannerTimer = 0;

    this.activeCooldowns = new Map();
    this.currentDouqiTitle = '斗之气：三段';

    this._bindEvents();
    this.syncKeybindBadges();
  }

  _bindEvents() {
    globalEvents.on('playerHpChanged', ({ hp, maxHp }) => {
      const pct = Math.max(0, (hp / maxHp) * 100);
      if (this.hpBarEl) this.hpBarEl.style.width = `${pct}%`;
      if (this.hpTextEl) this.hpTextEl.innerText = `${Math.ceil(hp)} / ${maxHp}`;
    });

    globalEvents.on('playerDouqiChanged', ({ douqi, maxDouqi }) => {
      const pct = Math.max(0, Math.min(100, (douqi / maxDouqi) * 100));
      if (this.douqiBarEl) this.douqiBarEl.style.width = `${pct}%`;
      if (this.douqiTextEl) {
        this.douqiTextEl.innerText = `${Math.floor(douqi)} / ${maxDouqi}`;
      }
    });

    globalEvents.on('playerSoulChanged', ({ soul, maxSoul }) => {
      const pct = Math.max(0, Math.min(100, (soul / maxSoul) * 100));
      if (this.soulBarEl) this.soulBarEl.style.width = `${pct}%`;
      if (this.soulTextEl) {
        this.soulTextEl.innerText = `${Math.floor(soul)} / ${maxSoul}`;
      }
    });

    globalEvents.on('douqiTitleChanged', (title) => {
      this.currentDouqiTitle = title;
      if (this.realmBadgeEl) this.realmBadgeEl.innerText = title;
    });

    globalEvents.on('playerBuffChanged', ({ liquidBuffTimer, meridianInjury }) => {
      this._syncStatusBadge({ liquidBuffTimer, meridianInjury, isMeditating: false });
    });

    globalEvents.on('meditationChanged', (isMeditating) => {
      this._syncStatusBadge({ isMeditating });
    });

    globalEvents.on('soulTierChanged', (tier) => {
      if (this.soulTierEl) this.soulTierEl.innerText = tier;
    });

    globalEvents.on('skillUnlocked', (skillId) => {
      const slot = this.skillSlots[skillId];
      if (slot) {
        slot.classList.remove('locked');
        slot.classList.add('ready');
      }
    });

    // 读档时同步所有技能槽的解锁/锁定状态
    globalEvents.on('syncUnlockedSkills', (unlockedList) => {
      const unlockedSet = new Set(unlockedList);
      for (const [skillId, slot] of Object.entries(this.skillSlots)) {
        if (!slot) continue;
        if (unlockedSet.has(skillId)) {
          slot.classList.remove('locked');
          slot.classList.add('ready');
        } else {
          slot.classList.remove('ready', 'cooldown');
          slot.classList.add('locked');
        }
      }
    });

    globalEvents.on('settingsChanged', () => {
      this.syncKeybindBadges();
    });

    globalEvents.on('skillCast', ({ skillId, duration }) => {
      this.activeCooldowns.set(skillId, { remaining: duration, total: duration });
      const slot = this.skillSlots[skillId];
      if (slot) {
        slot.classList.remove('ready');
        slot.classList.add('cooldown');
      }
    });

    globalEvents.on('sceneChanged', () => {
      if (this.bossHudEl) this.bossHudEl.classList.add('hidden');
      if (this.duelBannerEl) this.duelBannerEl.classList.add('hidden');
      this.duelBannerTimer = 0;
    });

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

    globalEvents.on('yaolaoVoice', (text) => {
      if (!text || this.yaolaoCooldown > 0) return;
      this.yaolaoCooldown = 3.2;
      this.yaolaoVoiceTimer = 4.2;
      if (this.yaolaoTextEl) this.yaolaoTextEl.innerText = text;
      if (this.yaolaoBannerEl) this.yaolaoBannerEl.classList.remove('hidden');
    });

    globalEvents.on('showDuelBanner', ({ subtitle = '演武对决', leftTitle = '萧炎', rightTitle = '强敌', hint = '', accentColor = '#ffa502', duration = 2.0 } = {}) => {
      this.duelBannerTimer = duration;
      if (this.duelSubEl) this.duelSubEl.innerText = subtitle;
      if (this.duelLeftEl) this.duelLeftEl.innerText = leftTitle;
      if (this.duelRightEl) this.duelRightEl.innerText = rightTitle;
      if (this.duelHintEl) this.duelHintEl.innerText = hint;
      if (this.duelBannerEl) {
        this.duelBannerEl.style.setProperty('--duel-accent', accentColor);
        this.duelBannerEl.classList.remove('hidden');
      }
    });
  }

  syncKeybindBadges() {
    if (!this.settingsManager) return;
    const setBadge = (el, action) => {
      if (!el) return;
      const badge = el.querySelector('.key-bind');
      if (badge) badge.innerText = this.settingsManager.formatKeyCode(this.settingsManager.getBind(action));
    };

    setBadge(this.potionSlotEl, 'potion');
    setBadge(this.skillSlots.space, 'dash');
    setBadge(this.skillSlots.q, 'skillQ');
    setBadge(this.skillSlots.e, 'skillE');
    setBadge(this.skillSlots.r, 'skillR');

    if (this.interactKeyTagEl) {
      this.interactKeyTagEl.innerText = this.settingsManager.formatKeyCode(this.settingsManager.getBind('interact'));
    }
  }


  _syncStatusBadge({ liquidBuffTimer, meridianInjury, isMeditating }) {
    if (!this.statusBadgeEl) return;
    if (isMeditating) {
      this.statusBadgeEl.className = 'status-badge meditate';
      this.statusBadgeEl.innerText = '🧘 吐纳修炼中';
      return;
    }
    if (meridianInjury) {
      this.statusBadgeEl.className = 'status-badge injury';
      this.statusBadgeEl.innerText = '🩸 经脉暗伤(-10%攻)';
      return;
    }
    if (liquidBuffTimer && liquidBuffTimer > 0) {
      this.statusBadgeEl.className = 'status-badge buff';
      this.statusBadgeEl.innerText = '✨ 灵液温养×2';
      return;
    }
    this.statusBadgeEl.className = 'status-badge hidden';
    this.statusBadgeEl.innerText = '';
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
    if (this.yaolaoCooldown > 0) this.yaolaoCooldown = Math.max(0, this.yaolaoCooldown - dt);
    if (this.yaolaoVoiceTimer > 0) {
      this.yaolaoVoiceTimer -= dt;
      if (this.yaolaoVoiceTimer <= 0 && this.yaolaoBannerEl) {
        this.yaolaoBannerEl.classList.add('hidden');
      }
    }
    if (this.duelBannerTimer > 0) {
      this.duelBannerTimer -= dt;
      if (this.duelBannerTimer <= 0 && this.duelBannerEl) {
        this.duelBannerEl.classList.add('hidden');
      }
    }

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
      } else if (overlay) {
        const pct = (data.remaining / data.total) * 100;
        overlay.style.height = `${pct}%`;
      }
    }
  }
}
