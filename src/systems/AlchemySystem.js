import { globalEvents } from '../core/EventBus.js';

/**
 * 炼药系统 (控火萃取小游戏)
 * 玩家长按鼠标或空格键注入斗气升温，松开自然降温，
 * 维持在绿色最佳温区积累提纯进度；长时间过热将累积焦糊值并触发炸炉重炼，
 * 零焦糊成丹将评定为【极品九成九】并额外获赠丹药！
 */
export class AlchemySystem {
  constructor() {
    this.modalEl = document.getElementById('alchemy-modal');
    this.indicatorEl = document.getElementById('temp-indicator');
    this.progressFillEl = document.getElementById('alchemy-progress');
    this.flameGlowEl = document.getElementById('flame-glow');
    this.statusEl = document.getElementById('alchemy-status');
    this.idealZoneEl = document.querySelector('#alchemy-modal .ideal-zone');
    this.soulBonusEl = document.getElementById('alchemy-soul-bonus');

    this.isActive = false;
    this.isLocked = false;
    this.temperature = 20; // 0 ~ 100
    this.progress = 0;     // 0 ~ 100
    this.scorch = 0;       // 0 ~ 100 过热焦糊值
    this.maxScorch = 0;    // 记录本次炼药最高焦糊，用于成丹品质评定
    this.isHeating = false;
    this.onCompleteCallback = null;

    this.targetMin = 45;
    this.targetMax = 70;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('mousedown', () => {
      if (this.isActive && !this.isLocked) this.isHeating = true;
    });
    window.addEventListener('mouseup', () => {
      if (this.isActive) this.isHeating = false;
    });

    window.addEventListener('keydown', (e) => {
      if (this.isActive && !this.isLocked && e.code === 'Space') {
        this.isHeating = true;
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (this.isActive && e.code === 'Space') {
        this.isHeating = false;
      }
    });
  }

  start(onComplete, options = {}) {
    const soulPower = options.soulPower || 40;
    const soulTier = options.soulTier || '凡境初窥';
    const zoneBonus = Math.min(14, Math.max(0, Math.floor((soulPower - 40) / 10) * 2));
    this.targetMin = Math.max(36, 45 - zoneBonus / 2);
    this.targetMax = Math.min(79, 70 + zoneBonus / 2);
    this.extractRate = 24 * (1 + Math.max(0, soulPower - 40) * 0.0025);
    this.scorchRate = 42 * Math.max(0.72, 1 - Math.max(0, soulPower - 40) * 0.0025);

    if (this.idealZoneEl) {
      this.idealZoneEl.style.left = `${this.targetMin}%`;
      this.idealZoneEl.style.width = `${this.targetMax - this.targetMin}%`;
    }
    if (this.soulBonusEl) {
      this.soulBonusEl.innerText = `✨ 灵魂力 ${soulPower} (${soulTier}) · 最佳温区 +${zoneBonus}% · 提纯加速 +${Math.round((this.extractRate / 24 - 1) * 100)}%`;
    }

    this.isActive = true;
    this.isLocked = false;
    this.onCompleteCallback = onComplete;
    this._resetCauldron();

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
    if (this.modalEl) this.modalEl.classList.remove('hidden');
    if (this.statusEl) {
      this.statusEl.innerText = '按住 [鼠标左键 / 空格] 温火，稳在绿色温区提纯...';
      this.statusEl.style.color = '#f1f2f6';
    }
  }

  _resetCauldron() {
    this.temperature = 24;
    this.progress = 0;
    this.scorch = 0;
    this.maxScorch = 0;
    this.isHeating = false;
    this._syncUI();
  }

  update(dt) {
    if (!this.isActive || this.isLocked) return;

    // 1. 控火温度物理
    if (this.isHeating) {
      this.temperature += 68 * dt;
    } else {
      this.temperature -= 46 * dt;
    }
    this.temperature = Math.max(5, Math.min(98, this.temperature));

    // 2. 温区判定与焦糊风险博弈
    const inIdealZone = this.temperature >= this.targetMin && this.temperature <= this.targetMax;

    if (inIdealZone) {
      this.progress += (this.extractRate || 24) * dt;
      this.scorch = Math.max(0, this.scorch - 18 * dt);
      if (this.statusEl) {
        this.statusEl.innerText = `🔥 火候绝佳！药力精华迅速提纯 (${Math.floor(this.progress)}%)`;
        this.statusEl.style.color = '#2ed573';
      }
    } else if (this.temperature < this.targetMin) {
      this.scorch = Math.max(0, this.scorch - 25 * dt);
      if (this.statusEl) {
        this.statusEl.innerText = '❄️ 火候偏弱，药力凝滞 (按住升温)';
        this.statusEl.style.color = '#70a1ff';
      }
    } else {
      // 过热：累积焦糊风险并略微损耗提纯进度
      const overheatFactor = 1 + (this.temperature - this.targetMax) / 25;
      this.scorch += (this.scorchRate || 42) * overheatFactor * dt;
      this.maxScorch = Math.max(this.maxScorch, this.scorch);
      this.progress = Math.max(0, this.progress - 6 * dt);
      if (this.statusEl) {
        this.statusEl.innerText = `⚠️ 火力过猛！焦糊风险 ${Math.min(100, Math.floor(this.scorch))}% (速松开降温!)`;
        this.statusEl.style.color = '#ff4757';
      }
    }

    this._syncUI();

    // 3. 炸炉判定 (可立刻重炼，不卡关)
    if (this.scorch >= 100) {
      this._triggerExplode();
      return;
    }

    // 4. 提纯成功判定
    if (this.progress >= 100) {
      this._finishSuccess();
    }
  }

  _syncUI() {
    if (this.indicatorEl) {
      this.indicatorEl.style.left = `${this.temperature}%`;
    }
    if (this.progressFillEl) {
      this.progressFillEl.style.width = `${Math.min(100, this.progress)}%`;
    }
    if (this.flameGlowEl) {
      const scale = 0.8 + (this.temperature / 100) * 0.85;
      const jitter = this.scorch > 35 ? (Math.random() - 0.5) * 8 : 0;
      this.flameGlowEl.style.transform = `translateX(${jitter}px) scale(${scale})`;
    }
  }

  _triggerExplode() {
    this.isLocked = true;
    this.isHeating = false;
    globalEvents.emit('triggerScreenShake', 14);
    if (this.statusEl) {
      this.statusEl.innerText = '💥 轰！火力失控炸炉了！药老：“莫急，稳住心神，再来一炉！”';
      this.statusEl.style.color = '#ff4757';
    }
    setTimeout(() => {
      if (!this.isActive) return;
      this._resetCauldron();
      this.isLocked = false;
      if (this.statusEl) {
        this.statusEl.innerText = '重新起火！点按控制节奏，稳在绿色温区...';
        this.statusEl.style.color = '#ffa502';
      }
    }, 1300);
  }

  _finishSuccess() {
    this.isActive = false;
    this.isLocked = false;
    this.isHeating = false;

    const quality = this.maxScorch < 15 ? 'perfect' : this.maxScorch < 55 ? 'good' : 'normal';
    const qualityLabel =
      quality === 'perfect'
        ? '✨ 极品九成九！筑基灵液大成！(完美控火额外赠 +1 回春散)'
        : quality === 'good'
          ? '✨ 上品八成！筑基灵液提纯成功！'
          : '✨ 成丹！筑基灵液炼制完成！';

    if (this.statusEl) {
      this.statusEl.innerText = qualityLabel;
      this.statusEl.style.color = '#ffa502';
    }

    globalEvents.emit('triggerScreenShake', 8);

    setTimeout(() => {
      if (this.modalEl) this.modalEl.classList.add('hidden');
      globalEvents.emit('resetInput');
      globalEvents.emit('resumeGame');
      if (this.onCompleteCallback) {
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = null;
        cb({ quality });
      }
    }, 1250);
  }
}
