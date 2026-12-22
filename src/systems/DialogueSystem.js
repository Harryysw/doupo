import { globalEvents } from '../core/EventBus.js';
import { resolveCharacterBySpeaker } from '../data/characters.config.js';

/**
 * 剧情对话与过场演出系统
 * 支持人物立绘占位展示(左/右双位切换)、电影黑边、镜头焦点平移、打字机速度自定义与防按键穿透
 */
export class DialogueSystem {
  constructor(settingsManager = null) {
    this.settingsManager = settingsManager;

    this.boxEl = document.getElementById('dialogue-box');
    this.avatarEl = document.getElementById('dialogue-avatar');
    this.nameEl = document.getElementById('dialogue-name');
    this.contentEl = document.getElementById('dialogue-content');
    this.letterboxTopEl = document.getElementById('cutscene-bar-top');
    this.letterboxBottomEl = document.getElementById('cutscene-bar-bottom');

    // 人物立绘占位舞台
    this.portraitStageEl = document.getElementById('dialogue-portrait-stage');
    this.portraitLeftEl = document.getElementById('portrait-slot-left');
    this.portraitRightEl = document.getElementById('portrait-slot-right');

    this.queue = [];
    this.onCompleteCallback = null;
    this.isActive = false;
    this.isCutscene = false;

    this.fullText = '';
    this.visibleChars = 0;
    this.typeSpeed = settingsManager ? settingsManager.typewriterSpeed : 52;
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

    globalEvents.on('settingsChanged', (sm) => {
      this.typeSpeed = sm.typewriterSpeed || 52;
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      const menuEl = document.getElementById('game-menu-modal');
      if (menuEl && !menuEl.classList.contains('hidden')) return;
      const interactCode = this.settingsManager ? this.settingsManager.getBind('interact') : 'KeyF';
      if (e.code === 'Space' || e.code === 'Enter' || e.code === interactCode) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.advance();
      }
    });
  }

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
    this._clearPortraits();

    this._showCurrent();
  }

  _setLetterbox(visible) {
    if (this.letterboxTopEl) this.letterboxTopEl.classList.toggle('active', visible);
    if (this.letterboxBottomEl) this.letterboxBottomEl.classList.toggle('active', visible);
  }

  _clearPortraits() {
    if (this.portraitStageEl) this.portraitStageEl.classList.add('hidden');
    if (this.portraitLeftEl) {
      this.portraitLeftEl.innerHTML = '';
      this.portraitLeftEl.className = 'portrait-slot left';
    }
    if (this.portraitRightEl) {
      this.portraitRightEl.innerHTML = '';
      this.portraitRightEl.className = 'portrait-slot right';
    }
  }

  _renderPortrait(item) {
    if (!this.portraitStageEl || !this.portraitLeftEl || !this.portraitRightEl) return;

    const char = resolveCharacterBySpeaker(item.speaker);
    // 旁白 / 系统提示不显示具体人物立绘，仅淡化两侧
    if (!char) {
      this.portraitLeftEl.classList.remove('speaking');
      this.portraitRightEl.classList.remove('speaking');
      if (!this.portraitLeftEl.innerHTML && !this.portraitRightEl.innerHTML) {
        this.portraitStageEl.classList.add('hidden');
      }
      return;
    }

    this.portraitStageEl.classList.remove('hidden');
    const isLeft = char.side === 'left';
    const activeSlot = isLeft ? this.portraitLeftEl : this.portraitRightEl;
    const otherSlot = isLeft ? this.portraitRightEl : this.portraitLeftEl;

    const portraitBody = char.portraitSrc
      ? `<img class="portrait-img" src="${char.portraitSrc}" alt="${char.name}" />`
      : `
        <div class="portrait-placeholder-silhouette" style="--p-color: ${char.color}; --p-accent: ${char.accent};">
          <div class="portrait-emblem">${char.avatar}</div>
          <div class="portrait-placeholder-tag">人物立绘占位</div>
        </div>
      `;

    activeSlot.innerHTML = `
      <div class="portrait-card" style="border-color: ${char.color};">
        ${portraitBody}
        <div class="portrait-caption">
          <div class="portrait-name">${char.name}</div>
          <div class="portrait-sub">${char.title}</div>
        </div>
      </div>
    `;

    activeSlot.classList.add('visible', 'speaking');
    otherSlot.classList.remove('speaking');
  }

  update(dt) {
    if (!this.isActive || !this.isTyping) return;
    if (this.typeSpeed >= 999) {
      this.visibleChars = this.fullText.length;
      this.isTyping = false;
    } else {
      this.visibleChars += this.typeSpeed * dt;
      if (this.visibleChars >= this.fullText.length) {
        this.visibleChars = this.fullText.length;
        this.isTyping = false;
      }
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

    // 渲染说话人立绘占位（支持后续一键替换真实PNG）
    this._renderPortrait(item);

    this.fullText = item.text || '';
    this.visibleChars = this.typeSpeed >= 999 ? this.fullText.length : 0;
    this.isTyping = this.typeSpeed < 999;
    if (this.contentEl) {
      this.contentEl.innerText = this.isTyping ? '' : this.fullText;
    }

    if (item.focusPos) {
      globalEvents.emit('cameraFocus', item.focusPos);
    }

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
    this._clearPortraits();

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
