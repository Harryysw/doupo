import { globalEvents } from '../core/EventBus.js';

/**
 * 剧情对话与过场演出系统
 * 支持打字机节奏、点击/[空格]/[Enter]/[F] 推进、过场电影黑边、镜头焦点平移、震屏演出与防按键穿透
 */
export class DialogueSystem {
  constructor() {
    this.boxEl = document.getElementById('dialogue-box');
    this.avatarEl = document.getElementById('dialogue-avatar');
    this.nameEl = document.getElementById('dialogue-name');
    this.contentEl = document.getElementById('dialogue-content');
    this.letterboxTopEl = document.getElementById('cutscene-bar-top');
    this.letterboxBottomEl = document.getElementById('cutscene-bar-bottom');

    this.queue = [];
    this.onCompleteCallback = null;
    this.isActive = false;
    this.isCutscene = false;

    // 打字机状态
    this.fullText = '';
    this.visibleChars = 0;
    this.typeSpeed = 52;
    this.isTyping = false;

    this._bindEvents();
  }

  _bindEvents() {
    if (this.boxEl) {
      this.boxEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.advance();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.advance();
      }
    });
  }

  /**
   * 启动对话或过场演出
   * @param {Array} dialogues 对话数组，支持 speaker, avatar, avatarBg, text, shake, focusPos
   * @param {Function|null} onComplete 结束回调
   * @param {Object} options { isCutscene: boolean }
   */
  start(dialogues, onComplete = null, options = {}) {
    if (!dialogues || dialogues.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.queue = [...dialogues];
    this.onCompleteCallback = onComplete;
    this.isActive = true;
    this.isCutscene = !!options.isCutscene;

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');

    if (this.boxEl) {
      this.boxEl.classList.remove('hidden');
      this.boxEl.classList.toggle('cutscene-mode', this.isCutscene);
    }
    this._setLetterbox(this.isCutscene);

    this._showCurrent();
  }

  _setLetterbox(visible) {
    if (this.letterboxTopEl) this.letterboxTopEl.classList.toggle('active', visible);
    if (this.letterboxBottomEl) this.letterboxBottomEl.classList.toggle('active', visible);
  }

  update(dt) {
    if (!this.isActive || !this.isTyping) return;
    this.visibleChars += this.typeSpeed * dt;
    if (this.visibleChars >= this.fullText.length) {
      this.visibleChars = this.fullText.length;
      this.isTyping = false;
    }
    if (this.contentEl) {
      this.contentEl.innerText = this.fullText.slice(0, Math.floor(this.visibleChars));
    }
  }

  _showCurrent() {
    if (this.queue.length === 0) {
      this._finish();
      return;
    }

    const item = this.queue[0];
    if (this.nameEl) this.nameEl.innerText = item.speaker;
    if (this.avatarEl) {
      this.avatarEl.innerText = item.avatar || '话';
      this.avatarEl.style.backgroundColor = item.avatarBg || '#3742fa';
    }

    this.fullText = item.text || '';
    this.visibleChars = 0;
    this.isTyping = true;
    if (this.contentEl) this.contentEl.innerText = '';

    // 镜头平移聚焦说话人/名场面位置
    if (item.focusPos) {
      globalEvents.emit('cameraFocus', item.focusPos);
    }

    // 关键名场面演出震屏
    if (item.shake) {
      globalEvents.emit('triggerScreenShake', item.shake);
    }
  }

  advance() {
    if (!this.isActive) return;

    if (this.isTyping) {
      this.isTyping = false;
      this.visibleChars = this.fullText.length;
      if (this.contentEl) this.contentEl.innerText = this.fullText;
      return;
    }

    this.queue.shift();
    if (this.queue.length > 0) {
      this._showCurrent();
    } else {
      this._finish();
    }
  }

  _finish() {
    this.isActive = false;
    this.isTyping = false;
    this.isCutscene = false;

    if (this.boxEl) {
      this.boxEl.classList.add('hidden');
      this.boxEl.classList.remove('cutscene-mode');
    }
    this._setLetterbox(false);

    // 恢复摄像机跟随主角
    globalEvents.emit('cameraClearFocus');
    globalEvents.emit('resetInput');
    globalEvents.emit('resumeGame');

    if (this.onCompleteCallback) {
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      cb();
    }
  }
}
