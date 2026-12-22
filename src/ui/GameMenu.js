import { globalEvents } from '../core/EventBus.js';
import { StoryPhase } from '../core/StoryManager.js';
import { RealmsConfig } from '../data/realms.config.js';
import { SkillsConfig } from '../data/skills.config.js';
import { CharactersConfig } from '../data/characters.config.js';
import { MainQuestSteps, evaluateSideQuests } from '../data/quests.config.js';
import { AlchemyRecipesConfig, FlamesConfig } from '../data/recipes.config.js';
import { KEYBIND_LABELS } from '../core/SettingsManager.js';

const SKILL_META = {
  attack: {
    actionKey: null,
    keyLabel: '鼠标左键',
    grade: '基础体术 · 三段连击',
    unlockHint: '初始掌握',
    desc: '挥拳施展三段近身连击，附带微前踏寸劲。命中目标可快速积攒斗气，第三段拥有更广扇形与高额削韧击退。'
  },
  space: {
    actionKey: 'dash',
    grade: '基础身法 · 无敌闪避',
    unlockHint: '初始掌握',
    desc: '向移动方向（或瞄准方向）瞬身突进并获得短暂无敌帧。在无敌帧内规避敌方攻击将触发【极限闪避】，瞬间回复斗气并触发顿帧。'
  },
  q: {
    actionKey: 'skillQ',
    grade: '黄阶高级斗技',
    unlockHint: '主线：瀑布溶洞药老授业后解锁',
    desc: '掌心催生强劲吸力，将前方扇形范围内的敌人强行拉扯至身前并造成短暂僵直，极克制后排远程弩手与游走目标。'
  },
  e: {
    actionKey: 'skillE',
    grade: '玄阶高级斗技',
    unlockHint: '主线：瀑布溶洞药老授业后解锁',
    desc: '贴身爆发近战寸劲，造成巨额初始伤害与强力破韧，随后在敌人体内引爆八重暗劲连跳，是击碎斗师霸体护甲的核心杀招。'
  },
  r: {
    actionKey: 'skillR',
    grade: '玄阶中级斗技',
    unlockHint: '主线：成人大比击败萧宁后解锁',
    desc: '催动火属性斗气轰出扇形烈焰风暴，震飞前方所有敌人并附加持续 3 秒的真实灼烧伤害，清场与补刀皆宜。'
  }
};

const REALM_ORDER = ['qi_3', 'qi_7', 'qi_9', 'douzhe_1'];

/**
 * 综合游戏菜单系统 (GameMenu)
 * 集成 6 大页面：人物属性 / 斗技阁 / 炼药炉 / 任务日志 / 人物图鉴 / 系统设置(存档与自定义键位)
 */
export class GameMenu {
  constructor({
    player,
    storyManager,
    inventorySystem,
    sceneManager,
    alchemySystem,
    settingsManager,
    saveManager,
    worldMap
  }) {
    this.player = player;
    this.storyManager = storyManager;
    this.inventorySystem = inventorySystem;
    this.sceneManager = sceneManager;
    this.alchemySystem = alchemySystem;
    this.settingsManager = settingsManager;
    this.saveManager = saveManager;
    this.worldMap = worldMap;

    this.modalEl = document.getElementById('game-menu-modal');
    this.contentEl = document.getElementById('game-menu-content');
    this.closeBtnEl = document.getElementById('btn-close-game-menu');
    this.tabBtns = document.querySelectorAll('.menu-tab-btn');
    this.quickBtns = document.querySelectorAll('.hud-menu-btn');
    this.toastEl = document.getElementById('game-menu-toast');

    this.isOpen = false;
    this.activeTab = 'stats';
    this.listeningAction = null;
    this.toastTimer = null;

    this._bindEvents();
  }

  _bindEvents() {
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

    // 点击半透明遮罩关闭
    if (this.modalEl) {
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl && !this.listeningAction) {
          this.close();
        }
      });
    }

    // 左侧/顶部 Tab 切换
    this.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.listeningAction) this.listeningAction = null;
        this.switchTab(btn.dataset.tab);
      });
    });

    // 右上角 HUD 快捷菜单入口
    this.quickBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tab = btn.dataset.tab || 'stats';
        if (this.isOpen && this.activeTab === tab) {
          this.close();
        } else {
          this.open(tab);
        }
      });
    });

    // 全局键盘监听：自定义键位录制、菜单开关、快捷子页直达
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      // 1. 若正在录制自定义键位，优先捕获按键
      if (this.listeningAction) {
        e.preventDefault();
        e.stopImmediatePropagation();

        if (e.code === 'Escape') {
          this.listeningAction = null;
          this.render();
          this.showToast('已取消改键');
          return;
        }

        // 忽略纯修饰键
        if (['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
          return;
        }

        const action = this.listeningAction;
        this.listeningAction = null;
        this.settingsManager.setBind(action, e.code);
        this.render();
        this.showToast(`已将【${KEYBIND_LABELS[action]}】设为 [${this.settingsManager.formatKeyCode(e.code)}]`);
        return;
      }

      // 2. Escape 关闭综合菜单；若当前无其他阻断弹窗，则直接打开系统设置页
      if (e.code === 'Escape') {
        if (this.isOpen) {
          e.preventDefault();
          this.close();
          return;
        }
        if (this.worldMap && this.worldMap.isOpen) {
          return; // 交给 WorldMap 自己处理 Escape 关闭
        }
        if (this._canOpen()) {
          e.preventDefault();
          this.open('settings');
          return;
        }
      }

      // 3. 自定义综合菜单快捷键 (默认 Tab)
      const menuCode = this.settingsManager ? this.settingsManager.getBind('menu') : 'Tab';
      if (e.code === menuCode) {
        e.preventDefault();
        if (this.isOpen) {
          this.close();
        } else if (this._canOpen()) {
          this.open(this.activeTab);
        }
        return;
      }

      // 4. 直达子页快捷键（若未被玩家自定义战斗键位占用）
      const shortcutMap = {
        KeyC: 'stats',
        KeyK: 'skills',
        KeyL: 'alchemy',
        KeyJ: 'quests',
        KeyB: 'codex'
      };
      const targetTab = shortcutMap[e.code];
      if (targetTab && !this._isCodeUsedByGameplay(e.code)) {
        e.preventDefault();
        if (this.isOpen) {
          if (this.activeTab === targetTab) {
            this.close();
          } else {
            this.switchTab(targetTab);
          }
        } else if (this._canOpen()) {
          this.open(targetTab);
        }
      }
    });

    globalEvents.on('saveUpdated', () => {
      if (this.isOpen && this.activeTab === 'settings') {
        this.render();
      }
    });
  }

  _isCodeUsedByGameplay(code) {
    if (!this.settingsManager) return false;
    return Object.values(this.settingsManager.keybinds).includes(code);
  }

  _canOpen() {
    // 仅在炼药控火小游戏、死亡/通关结算弹窗激活时禁止打开综合菜单；剧情对话和舆图打开时均可随时呼出！
    if (this.alchemySystem && this.alchemySystem.isActive) return false;
    if (this.sceneManager) {
      if (this.sceneManager.gameOverModalEl && !this.sceneManager.gameOverModalEl.classList.contains('hidden')) return false;
      if (this.sceneManager.clearModalEl && !this.sceneManager.clearModalEl.classList.contains('hidden')) return false;
    }
    return true;
  }

  open(tab = 'stats') {
    if (!this.isOpen && !this._canOpen()) return;
    // 若舆图正开着，先无缝切关舆图再打开综合菜单
    if (this.worldMap && this.worldMap.isOpen) {
      this.worldMap.close(true);
    }

    this.activeTab = tab || this.activeTab;
    this.isOpen = true;
    this.listeningAction = null;

    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');

    if (this.modalEl) this.modalEl.classList.remove('hidden');
    this._syncTabActiveState();
    this.render();
  }

  close() {
    this.isOpen = false;
    this.listeningAction = null;
    if (this.modalEl) this.modalEl.classList.add('hidden');
    globalEvents.emit('resetInput');
    // 若背后仍有过场对话或其他模态框，保持暂停态不提前恢复战斗
    if (!this.sceneManager || !this.sceneManager.isModalBusy()) {
      globalEvents.emit('resumeGame');
    }
  }

  switchTab(tab) {
    this.activeTab = tab;
    this._syncTabActiveState();
    this.render();
  }

  _syncTabActiveState() {
    this.tabBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeTab);
    });
  }

  showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.innerText = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      if (this.toastEl) this.toastEl.classList.add('hidden');
    }, 2200);
  }

  render() {
    if (!this.contentEl) return;

    switch (this.activeTab) {
      case 'stats':
        this._renderStatsTab();
        break;
      case 'skills':
        this._renderSkillsTab();
        break;
      case 'alchemy':
        this._renderAlchemyTab();
        break;
      case 'quests':
        this._renderQuestsTab();
        break;
      case 'codex':
        this._renderCodexTab();
        break;
      case 'settings':
        this._renderSettingsTab();
        break;
      default:
        this._renderStatsTab();
    }
  }

  // ==================== 1. 人物属性页 ====================
  _renderStatsTab() {
    const p = this.player;
    const inv = this.inventorySystem;
    const ch = CharactersConfig.xiaoyan;
    const currentIdx = REALM_ORDER.indexOf(p.realmId);
    const hasJade = this.storyManager.hasFlag('bought_jade');

    const realmNodesHtml = REALM_ORDER.map((id, idx) => {
      const r = RealmsConfig[id];
      const stateClass = idx < currentIdx ? 'passed' : idx === currentIdx ? 'current' : 'future';
      const stateLabel = idx < currentIdx ? '已突破' : idx === currentIdx ? '当前境界' : '待突破';
      return `
        <div class="realm-step ${stateClass}">
          <div class="realm-step-head">
            <span class="realm-step-title">${r.title}</span>
            <span class="realm-step-tag">${stateLabel}</span>
          </div>
          <div class="realm-step-nums">
            <span>气血 ${r.maxHp}</span>
            <span>攻击 ×${r.attackMult}</span>
            <span>灵魂 ${r.soulMax}</span>
            <span>${r.soulTier}</span>
          </div>
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `
      <div class="menu-section-grid stats-layout">
        <div class="menu-card hero-profile-card">
          <div class="hero-portrait-box" style="--p-color: ${ch.color}; --p-accent: ${ch.accent};">
            ${ch.portraitSrc
              ? `<img src="${ch.portraitSrc}" alt="${ch.name}" class="hero-portrait-img" />`
              : `<div class="hero-emblem">${ch.avatar}</div><div class="hero-portrait-note">主角立绘占位</div>`
            }
          </div>
          <div class="hero-meta">
            <h3>${ch.name} <span class="badge-gold">${p.douqiTitle}</span></h3>
            <p class="hero-sub">${ch.title} · ${ch.faction}</p>
            <p class="hero-bio">${ch.bio}</p>
            <div class="equip-row">
              <span class="equip-chip ${hasJade ? 'active' : ''}">
                ${hasJade ? '✅ 已佩戴：洗骨护心玉 (+30 气血上限)' : '⬜ 未佩戴护身宝物 (米特尔拍卖场可购)'}
              </span>
            </div>
          </div>
        </div>

        <div class="menu-card">
          <h4 class="card-heading">实时战斗属性</h4>
          <div class="stat-grid">
            <div class="stat-item">
              <span class="stat-label">气血值 (HP)</span>
              <span class="stat-value hp">${Math.ceil(p.hp)} / ${p.maxHp}${p.bonusMaxHp > 0 ? ` <small>(+${p.bonusMaxHp})</small>` : ''}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">斗气值 (MP)</span>
              <span class="stat-value douqi">${Math.floor(p.douqi)} / ${p.maxDouqi}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">灵魂力量 (${p.soulTier})</span>
              <span class="stat-value soul">${Math.floor(p.soul)} / ${p.maxSoul}${p.bonusMaxSoul > 0 ? ` <small>(+${p.bonusMaxSoul})</small>` : ''}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">灵魂洞察暴击</span>
              <span class="stat-value soul">${Math.round(p.getSoulCritChance() * 100)}% <small>(1.35×伤/1.3×破韧)</small></span>
            </div>
            <div class="stat-item">
              <span class="stat-label">斗气攻击倍率</span>
              <span class="stat-value gold">${Math.round(p.attackMult * 100)}%</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">移速 / 斗气回复</span>
              <span class="stat-value">${p.speed} / +${p.douqiRegen}s</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">随身金币</span>
              <span class="stat-value gold">🪙 ${inv.coins}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">回春散储备</span>
              <span class="stat-value hp">🧪 ${inv.potions} 瓶</span>
            </div>
          </div>
        </div>
      </div>

      <div class="menu-card" style="margin-top: 14px;">
        <h4 class="card-heading">第一关 · 境界突破脉络</h4>
        <div class="realm-ladder">${realmNodesHtml}</div>
      </div>
    `;
  }

  // ==================== 2. 斗技阁页 ====================
  _renderSkillsTab() {
    const mult = this.player.attackMult || 1.0;
    const skillIds = ['attack', 'space', 'q', 'e', 'r'];

    const cardsHtml = skillIds.map((id) => {
      const cfg = SkillsConfig[id];
      const meta = SKILL_META[id];
      const unlocked = this.player.isSkillUnlocked(id);
      const keyDisplay = meta.actionKey
        ? this.settingsManager.formatKeyCode(this.settingsManager.getBind(meta.actionKey))
        : meta.keyLabel;

      let paramsHtml = '';
      if (id === 'attack') {
        const dmgs = cfg.steps.map((s) => Math.round(s.damage * mult)).join(' / ');
        const gains = cfg.steps.map((s) => `+${s.douqiGain}`).join(' / ');
        paramsHtml = `
          <span>三段伤害：<b>${dmgs}</b></span>
          <span>命中回气：<b>${gains}</b></span>
          <span>攻击间隔：<b>${cfg.cooldown}s</b></span>
        `;
      } else if (id === 'space') {
        paramsHtml = `
          <span>冷却时间：<b>${cfg.cooldown}s</b></span>
          <span>无敌帧：<b>${cfg.iFrameDuration}s</b></span>
          <span>极限闪避：<b>+${cfg.perfectDodgeDouqiGain} 斗气</b></span>
        `;
      } else if (id === 'q') {
        paramsHtml = `
          <span>斗气消耗：<b>${cfg.douqiCost}</b></span>
          <span>冷却时间：<b>${cfg.cooldown}s</b></span>
          <span>伤害/削韧：<b>${Math.round(cfg.damage * mult)} / ${cfg.poiseDamage}</b></span>
          <span>牵引僵直：<b>${cfg.stunDuration}s</b></span>
        `;
      } else if (id === 'e') {
        const initDmg = Math.round(cfg.initialDamage * mult);
        const tickDmg = Math.round(cfg.darkForceTickDamage * mult);
        const totalPoise = cfg.poiseDamage + cfg.darkForceTicks * cfg.darkForcePoiseDamage;
        paramsHtml = `
          <span>斗气消耗：<b>${cfg.douqiCost}</b></span>
          <span>冷却时间：<b>${cfg.cooldown}s</b></span>
          <span>爆发伤害：<b>${initDmg} + ${tickDmg}×${cfg.darkForceTicks}</b></span>
          <span>总削韧值：<b>${totalPoise}</b></span>
        `;
      } else if (id === 'r') {
        const dmg = Math.round(cfg.damage * mult);
        const burn = Math.round(cfg.burnTickDamage * mult);
        paramsHtml = `
          <span>斗气消耗：<b>${cfg.douqiCost}</b></span>
          <span>冷却时间：<b>${cfg.cooldown}s</b></span>
          <span>烈焰伤害：<b>${dmg}</b></span>
          <span>灼烧效果：<b>${burn}/秒 × ${cfg.burnDuration}秒</b></span>
        `;
      }

      return `
        <div class="skill-detail-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="skill-detail-head">
            <div class="skill-key-pill">${keyDisplay}</div>
            <div class="skill-title-group">
              <h4>${cfg.name}</h4>
              <span class="skill-grade">${meta.grade}</span>
            </div>
            <span class="status-pill ${unlocked ? 'ok' : 'lock'}">${unlocked ? '已掌握' : '未解锁'}</span>
          </div>
          <p class="skill-desc">${meta.desc}</p>
          <div class="skill-params">${paramsHtml}</div>
          ${!unlocked ? `<div class="skill-unlock-tip">🔒 ${meta.unlockHint}</div>` : ''}
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `
      <div class="tab-intro-bar">
        <span>当前斗气攻击倍率：<b>${Math.round(mult * 100)}%</b>（下方技能伤害已随萧炎当前境界实时换算）</span>
      </div>
      <div class="skills-detail-grid">${cardsHtml}</div>
    `;
  }

  // ==================== 3. 炼药炉页 ====================
  _renderAlchemyTab() {
    const sm = this.storyManager;
    const inv = this.inventorySystem;
    const canPractice = sm.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
    const hasPerfect = sm.hasFlag('perfect_alchemy');

    const flamesHtml = FlamesConfig.map((f) => `
      <div class="flame-card ${f.unlocked ? 'unlocked' : 'locked'}">
        <div class="flame-dot" style="background: ${f.color}; box-shadow: 0 0 12px ${f.color};"></div>
        <div class="flame-info">
          <div class="flame-name">${f.name} <span class="flame-stage">${f.stage}</span></div>
          <div class="flame-desc">${f.desc}</div>
        </div>
      </div>
    `).join('');

    const recipesHtml = AlchemyRecipesConfig.map((r) => {
      const unlocked = sm.isPhaseAtLeast(r.unlockPhase);
      return `
        <div class="recipe-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="recipe-head">
            <h4>${r.name}</h4>
            <span class="badge-green">${r.grade}</span>
            <span class="status-pill ${unlocked ? 'ok' : 'lock'}">${unlocked ? '已收录' : '未解锁'}</span>
          </div>
          <div class="recipe-row"><b>所需药材：</b>${r.ingredients}</div>
          <div class="recipe-row"><b>丹药药效：</b>${r.effect}</div>
          <div class="recipe-row tip"><b>控火要诀：</b>${r.fireTip}</div>
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `
      <div class="menu-section-grid alchemy-top-grid">
        <div class="menu-card">
          <h4 class="card-heading">当前药材与丹药储备</h4>
          <div class="herb-stock-row">
            <div class="stock-chip">🌿 紫叶兰草：<b>${inv.herbs.herb_ziye || 0}</b></div>
            <div class="stock-chip">🌸 洗髓花：<b>${inv.herbs.herb_xisui || 0}</b></div>
            <div class="stock-chip">🧪 回春散：<b>${inv.potions}</b></div>
            <div class="stock-chip soul-chip">🔮 灵魂力：<b>${this.player.maxSoul} (${this.player.soulTier})</b> · 温区 +${this.player.getAlchemyZoneBonus()}%</div>
          </div>
          <div class="alchemy-practice-box">
            <div class="practice-status">
              ${hasPerfect
                ? '🏆 已达成【极品九成九】控火成就'
                : canPractice
                  ? '💡 可随时开启药鼎控火练习，零焦糊炼出极品可完成支线并获赠回春散！'
                  : '🔒 推进主线至【瀑布隐秘溶洞】拜药老为师后解锁随时控火练习'}
            </div>
            <button id="btn-alchemy-practice" class="menu-primary-btn" ${canPractice ? '' : 'disabled'}>
              🔥 重温控火炼药练习
            </button>
          </div>
        </div>

        <div class="menu-card">
          <h4 class="card-heading">火焰与异火图谱</h4>
          <div class="flames-list">${flamesHtml}</div>
        </div>
      </div>

      <div class="menu-card" style="margin-top: 14px;">
        <h4 class="card-heading">药老丹方收录</h4>
        <div class="recipes-grid">${recipesHtml}</div>
      </div>
    `;

    const practiceBtn = document.getElementById('btn-alchemy-practice');
    if (practiceBtn && canPractice) {
      practiceBtn.addEventListener('click', () => {
        this.close();
        this.alchemySystem.start((result) => {
          if (result && result.quality === 'perfect') {
            if (!this.storyManager.hasFlag('perfect_alchemy')) {
              this.storyManager.addFlag('perfect_alchemy');
              this.inventorySystem.addPotions(1);
              this.player.addBonusMaxSoul(10);
              globalEvents.emit('spawnDamageText', {
                x: this.player.x,
                y: this.player.y - 26,
                text: '极品控火! +1 回春散 · 灵魂上限+10',
                color: '#c56cf0',
                size: 18
              });
            } else {
              globalEvents.emit('spawnDamageText', {
                x: this.player.x,
                y: this.player.y - 26,
                text: '控火炉火纯青! (极品九成九)',
                color: '#ffa502',
                size: 17
              });
            }
          }
        }, { soulPower: this.player.maxSoul, soulTier: this.player.soulTier });
      });
    }
  }

  // ==================== 4. 任务日志页 ====================
  _renderQuestsTab() {
    const sm = this.storyManager;
    const sideQuests = evaluateSideQuests(sm, this.inventorySystem);

    const mainHtml = MainQuestSteps.map((step, idx) => {
      const done = sm.phase > step.phase;
      const active = sm.phase === step.phase;
      const stateClass = done ? 'done' : active ? 'active' : 'pending';
      const stateText = done ? '已完成' : active ? '进行中' : '未开启';

      return `
        <div class="quest-item ${stateClass}">
          <div class="quest-item-head">
            <span class="quest-index">第 ${idx + 1} 幕</span>
            <h4>${step.title}</h4>
            <span class="quest-loc">📍 ${step.location}</span>
            <span class="status-pill ${done ? 'ok' : active ? 'active' : 'lock'}">${stateText}</span>
          </div>
          <p class="quest-desc">${step.desc}</p>
        </div>
      `;
    }).join('');

    const sideHtml = sideQuests.map((sq) => `
      <div class="quest-item ${sq.completed ? 'done' : 'active'}">
        <div class="quest-item-head">
          <h4>${sq.title}</h4>
          <span class="quest-loc">📍 ${sq.location}</span>
          <span class="status-pill ${sq.completed ? 'ok' : 'active'}">${sq.completed ? '已完成' : sq.progressText}</span>
        </div>
        <p class="quest-desc">${sq.desc}</p>
        <div class="quest-reward">🎁 奖励：${sq.rewardText}</div>
      </div>
    `).join('');

    this.contentEl.innerHTML = `
      <div class="current-objective-box">
        <span class="obj-label">当前主线指引</span>
        <span class="obj-text">${sm.questObjective}</span>
      </div>
      <div class="menu-section-grid quests-grid">
        <div class="menu-card">
          <h4 class="card-heading">主线任务 · 乌坦城风云</h4>
          <div class="quest-list">${mainHtml}</div>
        </div>
        <div class="menu-card">
          <h4 class="card-heading">支线任务 · 江湖历练</h4>
          <div class="quest-list">${sideHtml}</div>
        </div>
      </div>
    `;
  }

  // ==================== 5. 人物图鉴页 ====================
  _renderCodexTab() {
    const allChars = Object.values(CharactersConfig);
    const unlockedCount = allChars.filter((c) => this.storyManager.isPhaseAtLeast(c.unlockPhase)).length;

    const cardsHtml = allChars.map((ch) => {
      const unlocked = this.storyManager.isPhaseAtLeast(ch.unlockPhase);
      if (!unlocked) {
        return `
          <div class="codex-card locked">
            <div class="codex-portrait-placeholder locked">
              <div class="codex-emblem">?</div>
              <div class="codex-tag">尚未结识</div>
            </div>
            <div class="codex-body">
              <h4>？？？</h4>
              <div class="codex-meta">阵营：未知 · 境界：未知</div>
              <p class="codex-bio">继续推进乌坦城主线剧情，与该人物照面后自动解锁档案与立绘占位。</p>
            </div>
          </div>
        `;
      }

      return `
        <div class="codex-card unlocked" style="--c-color: ${ch.color};">
          <div class="codex-portrait-placeholder" style="--p-color: ${ch.color}; --p-accent: ${ch.accent};">
            ${ch.portraitSrc
              ? `<img src="${ch.portraitSrc}" alt="${ch.name}" class="codex-img" />`
              : `<div class="codex-emblem">${ch.avatar}</div><div class="codex-tag">立绘占位</div>`
            }
          </div>
          <div class="codex-body">
            <h4>${ch.name}</h4>
            <div class="codex-title">${ch.title}</div>
            <div class="codex-meta">
              <span>🏛️ ${ch.faction}</span>
              <span>⚡ ${ch.realm}</span>
            </div>
            <p class="codex-bio">${ch.bio}</p>
          </div>
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `
      <div class="tab-intro-bar">
        <span>乌坦城人物收录进度：<b>${unlockedCount} / ${allChars.length}</b>（后续接入美术立绘 PNG 后将自动替换占位）</span>
      </div>
      <div class="codex-grid">${cardsHtml}</div>
    `;
  }

  // ==================== 6. 系统设置页（存档 + 自定义键位 + 偏好） ====================
  _renderSettingsTab() {
    const slots = this.saveManager.listSlots();
    const sm = this.settingsManager;

    const slotsHtml = slots.map((slot) => {
      const d = slot.data;
      const isAuto = slot.slotId === 'auto';
      const infoHtml = d
        ? `<div class="save-meta">📍 ${d.sceneName} · <b>${d.player.douqiTitle}</b></div>
           <div class="save-time">保存时间：${d.savedAt} | 🪙 ${d.inventory.coins} | 🧪 ${d.inventory.potions}</div>`
        : `<div class="save-empty">空存档位</div>`;

      return `
        <div class="save-slot-row">
          <div class="save-slot-info">
            <div class="save-slot-label">${slot.label} ${isAuto ? '<span class="badge-auto">切换场景自动保存</span>' : ''}</div>
            ${infoHtml}
          </div>
          <div class="save-slot-actions">
            ${!isAuto ? `<button class="mini-btn save-btn" data-save="${slot.slotId}">保存</button>` : ''}
            <button class="mini-btn load-btn" data-load="${slot.slotId}" ${d ? '' : 'disabled'}>读取</button>
            <button class="mini-btn del-btn" data-del="${slot.slotId}" ${d ? '' : 'disabled'}>删除</button>
          </div>
        </div>
      `;
    }).join('');

    const keybindsHtml = Object.entries(KEYBIND_LABELS).map(([action, label]) => {
      const isListening = this.listeningAction === action;
      const keyText = isListening
        ? '请按任意键 (Esc取消)...'
        : sm.formatKeyCode(sm.getBind(action));
      return `
        <div class="keybind-row">
          <span class="keybind-label">${label}</span>
          <button class="keybind-btn ${isListening ? 'listening' : ''}" data-rebind="${action}">${keyText}</button>
        </div>
      `;
    }).join('');

    const speedOptions = [
      { value: 30, label: '慢速' },
      { value: 52, label: '标准' },
      { value: 95, label: '快速' },
      { value: 9999, label: '瞬显' }
    ].map((opt) => `
      <button class="speed-btn ${sm.typewriterSpeed === opt.value ? 'active' : ''}" data-speed="${opt.value}">${opt.label}</button>
    `).join('');

    this.contentEl.innerHTML = `
      <div class="menu-section-grid settings-grid">
        <div class="menu-card">
          <div class="card-heading-row">
            <h4 class="card-heading">本地存档与读档</h4>
            <button id="btn-new-game" class="mini-btn del-btn">重新开始第一关</button>
          </div>
          <div class="save-slots-list">${slotsHtml}</div>

          <h4 class="card-heading" style="margin-top: 16px;">画面与对话偏好</h4>
          <div class="pref-row">
            <span>战斗震屏与镜头晃动</span>
            <button id="btn-toggle-shake" class="mini-btn ${sm.screenShakeEnabled ? 'save-btn' : ''}">
              ${sm.screenShakeEnabled ? '已开启' : '已关闭'}
            </button>
          </div>
          <div class="pref-row">
            <span>对话字幕显示速度</span>
            <div class="speed-btn-group">${speedOptions}</div>
          </div>
        </div>

        <div class="menu-card">
          <div class="card-heading-row">
            <h4 class="card-heading">自定义键位设置</h4>
            <button id="btn-reset-keys" class="mini-btn">恢复默认键位</button>
          </div>
          <div class="keybinds-list">${keybindsHtml}</div>
        </div>
      </div>
    `;

    // 绑定存档按钮
    this.contentEl.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.save;
        const ok = this.saveManager.saveToSlot(slotId, {
          player: this.player,
          storyManager: this.storyManager,
          inventorySystem: this.inventorySystem,
          sceneManager: this.sceneManager
        });
        if (ok) {
          this.showToast(`已成功保存至【手动存档 ${slotId.slice(-1)}】`);
          this.render();
        }
      });
    });

    this.contentEl.querySelectorAll('[data-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.load;
        const ok = this.saveManager.loadFromSlot(slotId, {
          player: this.player,
          storyManager: this.storyManager,
          inventorySystem: this.inventorySystem,
          sceneManager: this.sceneManager
        });
        if (ok) {
          this.close();
          globalEvents.emit('spawnDamageText', {
            x: this.player.x,
            y: this.player.y - 26,
            text: '读档成功!',
            color: '#70a1ff',
            size: 18
          });
        }
      });
    });

    this.contentEl.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.dataset.del;
        this.saveManager.deleteSlot(slotId);
        this.showToast('已删除该存档槽位');
        this.render();
      });
    });

    const newGameBtn = document.getElementById('btn-new-game');
    if (newGameBtn) {
      newGameBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }

    // 绑定震屏与打字机速度
    const shakeBtn = document.getElementById('btn-toggle-shake');
    if (shakeBtn) {
      shakeBtn.addEventListener('click', () => {
        sm.setScreenShake(!sm.screenShakeEnabled);
        this.render();
        this.showToast(sm.screenShakeEnabled ? '已开启战斗震屏' : '已关闭战斗震屏');
      });
    }

    this.contentEl.querySelectorAll('[data-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sm.setTypewriterSpeed(Number(btn.dataset.speed));
        this.render();
        this.showToast('已更新对话字幕速度');
      });
    });

    // 绑定改键按钮
    this.contentEl.querySelectorAll('[data-rebind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.listeningAction = btn.dataset.rebind;
        this.render();
      });
    });

    const resetKeysBtn = document.getElementById('btn-reset-keys');
    if (resetKeysBtn) {
      resetKeysBtn.addEventListener('click', () => {
        this.listeningAction = null;
        sm.resetKeybinds();
        this.render();
        this.showToast('已恢复全部默认键位');
      });
    }
  }
}
