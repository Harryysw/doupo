import { globalEvents } from '../core/EventBus.js';

/**
 * 剧情对话系统
 * 负责在重要剧情节点暂停游戏世界，弹出角色对话台词，并监听点击/空格按键推进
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

    this._bindEvents();
  }

  _bindEvents() {
    // 点击对话框推进
    if (this.boxEl) {
      this.boxEl.addEventListener('click', () => this.advance());
    }

    // 按空格键推进对话
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.isActive) {
        this.advance();
        e.preventDefault();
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

    // 暂停游戏物理与实体更新
    globalEvents.emit('pauseGame');

    if (this.boxEl) {
      this.boxEl.classList.remove('hidden');
    }

    this._showCurrent();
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
    if (this.contentEl) this.contentEl.innerText = item.text;
  }

  advance() {
    if (!this.isActive) return;

    this.queue.shift();
    if (this.queue.length > 0) {
      this._showCurrent();
    } else {
      this._finish();
    }
  }

  _finish() {
    this.isActive = false;
    if (this.boxEl) {
      this.boxEl.classList.add('hidden');
    }

    // 恢复游戏运行
    globalEvents.emit('resumeGame');

    if (this.onCompleteCallback) {
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      cb();
    }
  }
}
