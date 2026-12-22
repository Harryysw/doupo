import { globalEvents } from '../core/EventBus.js';

/**
 * 剧情对话系统
 * 支持打字机节奏、点击/[空格]/[Enter]/[F] 推进、震屏演出以及防按键穿透
 */
export class DialogueSystem {
  constructor() {
    this.boxEl = document.getElementById('dialogue-box');
    this.avatarEl = document.getElementById('dialogue-avatar');
    this.nameEl = document.getElementById('dialogue-name');
    this.contentEl = document.getElementById('dialogue-content');

    this.queue = [];
    this.onCompleteCallback = null;
    this.isActive = false;

    // 打字机状态
    this.fullText = '';
    this.visibleChars = 0;
    this.typeSpeed = 48; // 每秒字数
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

  start(dialogues, onComplete = null) {
    if (!dialogues || dialogues.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.queue = [...dialogues];
    this.onCompleteCallback = onComplete;
    this.isActive = true;

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');

    if (this.boxEl) {
      this.boxEl.classList.remove('hidden');
    }

    this._showCurrent();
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

    // 关键名场面演出震屏
    if (item.shake) {
      globalEvents.emit('triggerScreenShake', item.shake);
    }
  }

  advance() {
    if (!this.isActive) return;

    // 正在打字时，按一次先补全整句；已补全则进入下一句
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
    if (this.boxEl) {
      this.boxEl.classList.add('hidden');
    }

    globalEvents.emit('resetInput');
    globalEvents.emit('resumeGame');

    if (this.onCompleteCallback) {
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      cb();
    }
  }
}
