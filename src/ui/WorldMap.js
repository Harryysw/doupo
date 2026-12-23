import { globalEvents } from '../core/EventBus.js';

/**
 * 乌坦城生动地理舆图控制器
 * - 按 [M] 随时打开为【随身舆图（只读查看模式）】：查看当前方位、已解锁区域与主线指引，不可原地凭空瞬移
 * - 步行至各场景出口门禁 / 城门驿道时以【行旅模式】打开：可前往已解锁的乌坦城各处据点
 */
export class WorldMap {
  constructor(sceneManager, storyManager, settingsManager = null) {
    this.sceneManager = sceneManager;
    this.storyManager = storyManager;
    this.settingsManager = settingsManager;
    this.modalEl = document.getElementById('world-map-modal');
    this.closeBtnEl = document.getElementById('btn-close-map');
    this.noticeEl = document.getElementById('map-notice');
    this.nodeEls = document.querySelectorAll('.geo-node');

    this.isOpen = false;
    this.travelMode = false;
    this.gameMenu = null;

    this._bindEvents();
  }

  setGameMenu(gameMenu) {
    this.gameMenu = gameMenu;
  }

  _bindEvents() {
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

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
            `🗺️ 乌坦城随身舆图（仅查看 · 按 [${label}] 关闭）：欲前往他处，请先步行至当前场景的出口门禁`,
            false
          );
        }
      }
    });

    this.nodeEls.forEach((node) => {
      node.addEventListener('click', () => {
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
            this.noticeEl.innerText = '🚶 随身舆图仅作方位查看，不可凭空瞬移！请步行至本场景的【出口门禁】后再启程前往。';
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

  open(noticeText = '🚪 你已抵达场景出口，请点击已点亮据点启程前往：', allowTravel = true) {
    this.isOpen = true;
    this.travelMode = !!allowTravel;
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

    this.nodeEls.forEach((node) => {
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
