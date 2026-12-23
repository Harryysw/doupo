import { globalEvents } from '../core/EventBus.js';

const ESTATE_SCENES = new Set(['xiao_plaza', 'xiao_hall', 'xiao_mountain', 'xiao_cave', 'xiao_arena']);

/**
 * 双层级地理舆图控制器（🏯 萧家府邸内图 ↔ 🏙️ 乌坦城势力全图）
 * - 按 [M] 打开为【随身舆图（仅查看模式）】：自动匹配当前所在层级，不可凭空原地瞬移
 * - 步行至场景驿道出口时以【行旅模式】打开：可跨区前往已解锁据点
 */
export class WorldMap {
  constructor(sceneManager, storyManager, settingsManager = null) {
    this.sceneManager = sceneManager;
    this.storyManager = storyManager;
    this.settingsManager = settingsManager;
    this.modalEl = document.getElementById('world-map-modal');
    this.titleEl = document.getElementById('world-map-title');
    this.closeBtnEl = document.getElementById('btn-close-map');
    this.noticeEl = document.getElementById('map-notice');
    this.nodeEls = document.querySelectorAll('.geo-node');
    this.layerBtns = document.querySelectorAll('.map-layer-btn');
    this.layerPanels = document.querySelectorAll('.map-layer-panel');

    this.isOpen = false;
    this.travelMode = false;
    this.activeLayer = 'estate';
    this.gameMenu = null;

    this._bindEvents();
  }

  setGameMenu(gameMenu) {
    this.gameMenu = gameMenu;
  }

  setLayer(layer) {
    this.activeLayer = layer === 'city' ? 'city' : 'estate';
    if (this.titleEl) {
      this.titleEl.innerText = this.activeLayer === 'estate'
        ? '萧家府邸 · 内院舆图'
        : '乌坦城 · 势力地理全图';
    }
    this.layerBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.layer === this.activeLayer);
    });
    this.layerPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.layerPanel !== this.activeLayer);
    });
  }

  _bindEvents() {
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

    this.layerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setLayer(btn.dataset.layer);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (this.gameMenu && (this.gameMenu.isOpen || this.gameMenu.listeningAction)) return;
      if (e.code === 'Escape' && this.isOpen) {
        this.close();
        return;
      }
      const mapCode = this.settingsManager ? this.settingsManager.getBind('map') : 'KeyM';
      if (e.code === mapCode) {
        if (this.isOpen) {
          this.close();
        } else if (this.sceneManager && !this.sceneManager.isModalBusy()) {
          const label = this.settingsManager ? this.settingsManager.formatKeyCode(mapCode) : 'M';
          this.open(
            `🗺️ 双层随身舆图（仅查看 · 按 [${label}] 关闭）：可自由切换府邸/全城视图；启程请步行至大门或驿道`,
            false
          );
        }
      }
    });

    this.nodeEls.forEach((node) => {
      node.addEventListener('click', () => {
        // 跨层级切换节点（如：萧家南大门 → 乌坦城全图；萧家府邸 → 萧家内院图）
        if (node.dataset.switchLayer) {
          this.setLayer(node.dataset.switchLayer);
          return;
        }

        if (!node.classList.contains('unlocked')) {
          if (this.noticeEl) this.noticeEl.innerText = '⚠️ 该区域尚未随剧情发展开放！';
          return;
        }

        const targetSceneId = node.dataset.scene;
        if (!targetSceneId || !this.sceneManager) return;

        if (targetSceneId === this.sceneManager.currentSceneId) {
          if (this.noticeEl) this.noticeEl.innerText = '📍 你当前正身处此处。';
          return;
        }

        if (!this.travelMode) {
          if (this.noticeEl) {
            this.noticeEl.innerText = '🚶 随身舆图仅作方位查看，不可凭空瞬移！请直接步行穿过对应大门，或至驿道出口启程。';
          }
          return;
        }

        if (this.sceneManager.hasActiveHostiles()) {
          if (this.noticeEl) this.noticeEl.innerText = '⚔️ 当前正在激战中，请先肃清眼前强敌再启程转移！';
          return;
        }

        this.close();
        this.sceneManager.loadScene(targetSceneId);
      });
    });
  }

  open(noticeText = '🚪 你已抵达驿道出口，可切换【萧家府邸 / 乌坦城】并点击已点亮据点启程前往：', allowTravel = true) {
    this.isOpen = true;
    this.travelMode = !!allowTravel;
    const currentScene = this.sceneManager ? this.sceneManager.currentSceneId : 'xiao_plaza';
    this.setLayer(ESTATE_SCENES.has(currentScene) ? 'estate' : 'city');
    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
    if (this.noticeEl) this.noticeEl.innerText = noticeText;
    if (this.modalEl) {
      this.modalEl.classList.toggle('readonly-mode', !this.travelMode);
      this.modalEl.classList.remove('hidden');
    }
    this._refreshNodes();
  }

  close(silent = false) {
    this.isOpen = false;
    this.travelMode = false;
    globalEvents.emit('resetInput');
    if (!silent) {
      globalEvents.emit('resumeGame');
    }
    if (this.modalEl) {
      this.modalEl.classList.remove('readonly-mode');
      this.modalEl.classList.add('hidden');
    }
  }

  _refreshNodes() {
    if (!this.sceneManager || !this.storyManager) return;

    const currentScene = this.sceneManager.currentSceneId;
    const questTargetScene = this.storyManager.getCurrentQuestTargetScene();
    const inEstate = ESTATE_SCENES.has(currentScene);
    const questInEstate = ESTATE_SCENES.has(questTargetScene);

    this.nodeEls.forEach((node) => {
      if (node.dataset.switchLayer) {
        const isEstateGroup = node.dataset.group === 'estate';
        node.classList.toggle('current', isEstateGroup && inEstate);
        node.classList.toggle('quest-target', isEstateGroup ? (questInEstate && !inEstate) : (!questInEstate && inEstate));
        return;
      }

      const sceneId = node.dataset.scene;
      const isUnlocked = this.storyManager.isSceneUnlocked(sceneId);
      const isCurrent = sceneId === currentScene;
      const isQuestTarget = sceneId === questTargetScene;

      node.classList.toggle('unlocked', isUnlocked);
      node.classList.toggle('current', isCurrent);
      node.classList.toggle('quest-target', isQuestTarget && !isCurrent);
    });
  }
}
