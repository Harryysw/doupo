import { globalEvents } from '../core/EventBus.js';

/**
 * 炼药系统 (控火萃取小游戏)
 * 玩家长按鼠标或空格键为药鼎注入斗气升温，松开自然冷却，
 * 维持火焰在绿色最佳萃取温区积累进度，完成【筑基灵液】的提纯
 */
export class AlchemySystem {
  constructor() {
    this.modalEl = document.getElementById('alchemy-modal');
    this.indicatorEl = document.getElementById('temp-indicator');
    this.progressFillEl = document.getElementById('alchemy-progress');
    this.flameGlowEl = document.getElementById('flame-glow');
    this.statusEl = document.getElementById('alchemy-status');

    this.isActive = false;
    this.temperature = 20; // 0 ~ 100
    this.progress = 0; // 0 ~ 100
    this.isHeating = false;
    this.onCompleteCallback = null;

    this.targetMin = 45;
    this.targetMax = 70;

    this._bindEvents();
  }

  _bindEvents() {
    // 鼠标长按升温
    window.addEventListener('mousedown', () => {
      if (this.isActive) this.isHeating = true;
    });
    window.addEventListener('mouseup', () => {
      if (this.isActive) this.isHeating = false;
    });

    // 空格键长按升温
    window.addEventListener('keydown', (e) => {
      if (this.isActive && e.code === 'Space') {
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

  start(onComplete) {
    this.isActive = true;
    this.onCompleteCallback = onComplete;
    this.temperature = 20;
    this.progress = 0;
    this.isHeating = false;

    globalEvents.emit('pauseGame');
    if (this.modalEl) this.modalEl.classList.remove('hidden');
    if (this.statusEl) this.statusEl.innerText = '按住温火，维持在绿色温区...';
  }

  update(dt) {
    if (!this.isActive) return;

    // 1. 控火温度物理
    if (this.isHeating) {
      this.temperature += 65 * dt; // 升温
    } else {
      this.temperature -= 45 * dt; // 自然冷却
    }
    this.temperature = Math.max(5, Math.min(95, this.temperature));

    // 2. 检查是否在目标萃取温区
    const inIdealZone = this.temperature >= this.targetMin && this.temperature <= this.targetMax;

    if (inIdealZone) {
      this.progress += 25 * dt; // 约4秒完成提炼
      if (this.statusEl) {
        this.statusEl.innerText = '🔥 火候绝佳！药力精华正在迅速提纯...';
        this.statusEl.style.color = '#2ed573';
      }
    } else {
      if (this.temperature < this.targetMin) {
        if (this.statusEl) {
          this.statusEl.innerText = '⚠️ 火候太弱，药力无法融化 (按住升温)';
          this.statusEl.style.color = '#70a1ff';
        }
      } else {
        if (this.statusEl) {
          this.statusEl.innerText = '⚠️ 火力过猛，药材有焦糊风险 (松开降温)';
          this.statusEl.style.color = '#ff4757';
        }
      }
    }

    // 3. UI 映射更新
    if (this.indicatorEl) {
      this.indicatorEl.style.left = `${this.temperature}%`;
    }
    if (this.progressFillEl) {
      this.progressFillEl.style.width = `${Math.min(100, this.progress)}%`;
    }
    if (this.flameGlowEl) {
      const scale = 0.8 + (this.temperature / 100) * 0.8;
      this.flameGlowEl.style.transform = `scale(${scale})`;
    }

    // 4. 提纯成功判定
    if (this.progress >= 100) {
      this._finishSuccess();
    }
  }

  _finishSuccess() {
    this.isActive = false;
    if (this.statusEl) {
      this.statusEl.innerText = '✨ 萃取大成！筑基灵液炼制成功！';
      this.statusEl.style.color = '#ffa502';
    }

    globalEvents.emit('triggerScreenShake', 8);

    setTimeout(() => {
      if (this.modalEl) this.modalEl.classList.add('hidden');
      globalEvents.emit('resumeGame');
      if (this.onCompleteCallback) {
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = null;
        cb();
      }
    }, 1200);
  }
}
