import { globalEvents } from '../core/EventBus.js';

/**
 * 炼药品质纯函数评定（四阶可解释分级）
 */
export function evaluateAlchemyQuality(maxScorch = 0) {
  const s = Math.max(0, Number.isFinite(maxScorch) ? maxScorch : 0);
  if (s < 15) {
    return { quality: 'perfect', label: '极品九成九', reason: '全程近乎零焦糊，药力极致精纯' };
  }
  if (s < 35) {
    return { quality: 'superior', label: '上品八成', reason: '控火沉稳，仅轻微过热' };
  }
  if (s < 60) {
    return { quality: 'good', label: '良品七成', reason: '火候略有波动但顺利成丹' };
  }
  return { quality: 'normal', label: '普通成丹', reason: '多次过热，药效略有折损' };
}

/**
 * 炼药系统 (控火萃取小游戏)
 * - 全部状态倒计时由 dt 驱动（无裸 setTimeout 竞态）
 * - 支持窗口失焦保护 (window.blur)、ESC 中途取消恢复暂停、按配方名动态显示成丹文案
 */
export class AlchemySystem {
  constructor() {
    const hasDom = typeof document !== 'undefined';
    this.modalEl = hasDom ? document.getElementById('alchemy-modal') : null;
    this.indicatorEl = hasDom ? document.getElementById('temp-indicator') : null;
    this.progressFillEl = hasDom ? document.getElementById('alchemy-progress') : null;
    this.flameGlowEl = hasDom ? document.getElementById('flame-glow') : null;
    this.statusEl = hasDom ? document.getElementById('alchemy-status') : null;
    this.idealZoneEl = hasDom ? document.querySelector('#alchemy-modal .ideal-zone') : null;
    this.soulBonusEl = hasDom ? document.getElementById('alchemy-soul-bonus') : null;

    this.isActive = false;
    this.isLocked = false;
    this.temperature = 20; // 0 ~ 100
    this.progress = 0;     // 0 ~ 100
    this.scorch = 0;       // 0 ~ 100 过热焦糊值
    this.maxScorch = 0;    // 记录本次炼药最高焦糊，用于成丹品质评定
    this.isHeating = false;
    this.recipeName = '丹药';
    this.onCompleteCallback = null;
    this.onCancelCallback = null;

    this.targetMin = 45;
    this.targetMax = 70;
    this.extractRate = 24;
    this.scorchRate = 42;

    // dt 驱动的炸炉重炼与成丹收尾计时器
    this.explodeTimer = 0;
    this.finishTimer = 0;
    this.pendingResult = null;

    this._bindEvents();
  }

  _bindEvents() {
    if (typeof window === 'undefined') return;

    window.addEventListener('mousedown', () => {
      if (this.isActive && !this.isLocked) this.isHeating = true;
    });
    window.addEventListener('mouseup', () => {
      if (this.isActive) this.isHeating = false;
    });
    window.addEventListener('blur', () => {
      this.isHeating = false;
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      if (e.code === 'Escape' && this.finishTimer <= 0) {
        e.preventDefault();
        this.cancel();
        return;
      }
      if (!this.isLocked && e.code === 'Space') {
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
    const soulTier = options.soulTier || '凡境初期';
    this.recipeName = options.recipeName || '丹药';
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
    this.explodeTimer = 0;
    this.finishTimer = 0;
    this.pendingResult = null;
    this.onCompleteCallback = onComplete || null;
    this.onCancelCallback = options.onCancel || null;
    this._resetCauldron();

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
    if (this.modalEl) this.modalEl.classList.remove('hidden');
    if (this.statusEl) {
      this.statusEl.innerText = `正在炼制【${this.recipeName}】：按住 [左键 / 空格] 控火，[ESC] 可中途熄火退出`;
      this.statusEl.style.color = '#f1f2f6';
    }
  }

  cancel() {
    if (!this.isActive) return;
    this.isActive = false;
    this.isLocked = false;
    this.isHeating = false;
    this.explodeTimer = 0;
    this.finishTimer = 0;
    this.pendingResult = null;
    this.onCompleteCallback = null;
    const cancelCb = this.onCancelCallback;
    this.onCancelCallback = null;

    if (this.modalEl) this.modalEl.classList.add('hidden');
    globalEvents.emit('resetInput');
    globalEvents.emit('resumeGame');
    if (cancelCb) cancelCb();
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
    if (!this.isActive) return;

    // 0a. 成丹展示倒计时（dt 驱动）
    if (this.finishTimer > 0) {
      this.finishTimer -= dt;
      if (this.finishTimer <= 0) {
        this.finishTimer = 0;
        this.isActive = false;
        this.isLocked = false;
        this.isHeating = false;
        if (this.modalEl) this.modalEl.classList.add('hidden');
        globalEvents.emit('resetInput');
        globalEvents.emit('resumeGame');
        const cb = this.onCompleteCallback;
        const res = this.pendingResult;
        this.onCompleteCallback = null;
        this.onCancelCallback = null;
        this.pendingResult = null;
        if (cb) cb(res);
      }
      return;
    }

    // 0b. 炸炉重炼倒计时（dt 驱动）
    if (this.explodeTimer > 0) {
      this.explodeTimer -= dt;
      if (this.explodeTimer <= 0) {
        this.explodeTimer = 0;
        this._resetCauldron();
        this.isLocked = false;
        if (this.statusEl) {
          this.statusEl.innerText = '重新起火！点按控制节奏，稳在绿色温区...';
          this.statusEl.style.color = '#ffa502';
        }
      }
      return;
    }

    if (this.isLocked) return;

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
        this.statusEl.innerText = `🔥 火候绝佳！【${this.recipeName}】药力精华迅速提纯 (${Math.floor(this.progress)}%)`;
        this.statusEl.style.color = '#2ed573';
      }
    } else if (this.temperature < this.targetMin) {
      this.scorch = Math.max(0, this.scorch - 25 * dt);
      if (this.statusEl) {
        this.statusEl.innerText = '❄️ 火候偏弱，药力凝滞 (按住升温 · ESC退出)';
        this.statusEl.style.color = '#70a1ff';
      }
    } else {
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
    this.explodeTimer = 1.3;
    globalEvents.emit('triggerScreenShake', 14);
    if (this.statusEl) {
      this.statusEl.innerText = '💥 轰！火力失控炸炉了！药老：“莫急，稳住心神，再来一炉！”';
      this.statusEl.style.color = '#ff4757';
    }
  }

  _finishSuccess() {
    this.isLocked = true;
    this.isHeating = false;
    const evalRes = evaluateAlchemyQuality(this.maxScorch);
    this.pendingResult = {
      quality: evalRes.quality,
      label: evalRes.label,
      reason: evalRes.reason,
      maxScorch: Math.round(this.maxScorch),
      recipeName: this.recipeName
    };
    this.finishTimer = 1.25;

    if (this.statusEl) {
      this.statusEl.innerText = `✨ ${evalRes.label}！【${this.recipeName}】炼制成功（${evalRes.reason}）`;
      this.statusEl.style.color = '#ffa502';
    }

    globalEvents.emit('triggerScreenShake', 8);
  }
}
