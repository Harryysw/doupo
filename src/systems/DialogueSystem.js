import { globalEvents } from '../core/EventBus.js';
import { resolveCharacterBySpeaker } from '../data/characters.config.js';

/**
 * 剧情对话与过场演出系统
 * 支持人物立绘占位展示(左/右双位切换)、电影黑边、镜头焦点平移、打字机速度自定义、
 * 以及高代入感互动分支选项 (choices，支持点击与数字键 1/2/3 选择)
 */
export class DialogueSystem {
  constructor(settingsManager = null) {
    this.settingsManager = settingsManager;

    this.boxEl = document.getElementById('dialogue-box');
    this.avatarEl = document.getElementById('dialogue-avatar');
    this.nameEl = document.getElementById('dialogue-name');
    this.contentEl = document.getElementById('dialogue-content');
    this.promptEl = this.boxEl ? this.boxEl.querySelector('.dialogue-prompt') : null;
    this.letterboxTopEl = document.getElementById('cutscene-bar-top');
    this.letterboxBottomEl = document.getElementById('cutscene-bar-bottom');

    // 动态创建对话选项容器
    this.choicesEl = document.getElementById('dialogue-choices');
    if (!this.choicesEl && this.boxEl) {
      this.choicesEl = document.createElement('div');
      this.choicesEl.id = 'dialogue-choices';
      this.choicesEl.className = 'dialogue-choices hidden';
      if (this.promptEl) {
        this.boxEl.insertBefore(this.choicesEl, this.promptEl);
      } else {
        this.boxEl.appendChild(this.choicesEl);
      }
    }

    // 人物立绘占位舞台
    this.portraitStageEl = document.getElementById('dialogue-portrait-stage');
    this.portraitLeftEl = document.getElementById('portrait-slot-left');
    this.portraitRightEl = document.getElementById('portrait-slot-right');

    this.queue = [];
    this.onCompleteCallback = null;
    this.isActive = false;
    this.isCutscene = false;
    this.activeChoices = null;

    this.fullText = '';
    this.visibleChars = 0;
    this.typeSpeed = settingsManager ? settingsManager.typewriterSpeed : 52;
    this.isTyping = false;

    this._bindEvents();
  }

  _bindEvents() {
    if (this.boxEl) {
      this.boxEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest('.dialogue-choice-btn')) return;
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

      // 若当前处于分支选项等待状态，支持按数字键 1/2/3 快速选择
      if (this.activeChoices && !this.isTyping) {
        if (e.code === 'Digit1' && this.activeChoices[0]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this._selectChoice(0);
          return;
        }
        if (e.code === 'Digit2' && this.activeChoices[1]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this._selectChoice(1);
          return;
        }
        if (e.code === 'Digit3' && this.activeChoices[2]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this._selectChoice(2);
          return;
        }
        // 等待选项时屏蔽空格直接跳过
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
      }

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
    this.activeChoices = null;

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');

    if (this.boxEl) {
      this.boxEl.classList.remove('hidden');
      this.boxEl.classList.toggle('cutscene-mode', this.isCutscene);
    }
    this._setLetterbox(this.isCutscene);
    this._clearPortraits();
    this._clearChoices();

    this._showCurrent();
  }

  _setLetterbox(visible) {
    if (this.letterboxTopEl) this.letterboxTopEl.classList.toggle('active', visible);
    if (this.letterboxBottomEl) this.letterboxBottomEl.classList.toggle('active', visible);
  }

  _clearChoices() {
    this.activeChoices = null;
    if (this.choicesEl) {
      this.choicesEl.innerHTML = '';
      this.choicesEl.classList.add('hidden');
    }
    if (this.promptEl) this.promptEl.classList.remove('hidden');
  }

  _renderChoices(choices) {
    if (!this.choicesEl || !choices || choices.length === 0) {
      this._clearChoices();
      return;
    }
    this.activeChoices = choices;
    this.choicesEl.innerHTML = choices.map((c, idx) => `
      <button class="dialogue-choice-btn" data-choice-idx="${idx}">
        <span class="choice-num">${idx + 1}</span>
        <span class="choice-label">${c.label}</span>
        ${c.tag ? `<span class="choice-tag">${c.tag}</span>` : ''}
      </button>
    `).join('');
    this.choicesEl.classList.remove('hidden');
    if (this.promptEl) this.promptEl.classList.add('hidden');

    this.choicesEl.querySelectorAll('.dialogue-choice-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._selectChoice(Number(btn.dataset.choiceIdx));
      });
    });
  }

  _selectChoice(idx) {
    if (!this.activeChoices || !this.activeChoices[idx]) return;
    const choice = this.activeChoices[idx];
    const currentItem = this.queue[0];
    this._clearChoices();

    if (choice.action) {
      globalEvents.emit('dialogueChoiceSelected', {
        action: choice.action,
        payload: choice.payload || null
      });
    }
    if (typeof choice.onSelect === 'function') {
      choice.onSelect();
    }

    // 若该选项设置了 repeatPrompt，先播反馈对白再回到同一选择节点（用于《焚诀》试探彩蛋）
    if (choice.repeatPrompt && currentItem) {
      const followups = Array.isArray(choice.nextDialogues) ? [...choice.nextDialogues] : [];
      this.queue.splice(0, 1, ...followups, currentItem);
    } else {
      this.queue.shift();
      if (Array.isArray(choice.nextDialogues) && choice.nextDialogues.length > 0) {
        this.queue.unshift(...choice.nextDialogues);
      }
    }

    if (this.queue.length > 0) {
      this._showCurrent();
    } else {
      this._finish();
    }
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
    if (!this.isTyping) {
      const item = this.queue[0];
      if (item && item.choices && item.choices.length > 0) {
        this._renderChoices(item.choices);
      }
    }
  }

  _showCurrent() {
    if (this.queue.length === 0) {
      this._finish();
      return;
    }

    const item = this.queue[0];
    this._clearChoices();
    if (this.nameEl) this.nameEl.innerText = item.speaker;
    if (this.avatarEl) {
      const charInfo = resolveCharacterBySpeaker(item.speaker);
      if (charInfo && charInfo.portraitSrc) {
        this.avatarEl.innerHTML = `<img src="${charInfo.portraitSrc}" alt="${charInfo.name}" class="avatar-portrait-img" />`;
        this.avatarEl.style.backgroundColor = 'transparent';
      } else {
        this.avatarEl.innerText = item.avatar || '话';
        this.avatarEl.style.backgroundColor = item.avatarBg || '#3742fa';
      }
    }

    this._renderPortrait(item);

    this.fullText = item.text || '';
    this.visibleChars = this.typeSpeed >= 999 ? this.fullText.length : 0;
    this.isTyping = this.typeSpeed < 999;
    if (this.contentEl) {
      this.contentEl.innerText = this.isTyping ? '' : this.fullText;
    }
    if (!this.isTyping && item.choices && item.choices.length > 0) {
      this._renderChoices(item.choices);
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
      const item = this.queue[0];
      if (item && item.choices && item.choices.length > 0) {
        this._renderChoices(item.choices);
      }
      return;
    }

    // 有未做出的分支选项时，禁止点击空白跳过
    if (this.activeChoices && this.activeChoices.length > 0) {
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
    this._clearChoices();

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
