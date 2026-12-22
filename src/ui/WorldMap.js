import { globalEvents } from '../core/EventBus.js';

/**
 * 乌坦城生动地理舆图控制器
 * 支持自定义地图快捷键随时查看方位；非战斗状态下可点击已解锁据点神行前往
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
          this.open(`🗺️ 乌坦城地理全图 (按 [${label}] 关闭)：点击已点亮据点可神行前往`);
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

        if (this.sceneManager.hasActiveHostiles() && targetSceneId !== this.sceneManager.currentSceneId) {
          if (this.noticeEl) this.noticeEl.innerText = '⚔️ 当前正在激战中，请先肃清眼前强敌再神行转移！';
          return;
        }

        this.close();
        this.sceneManager.loadScene(targetSceneId);
      });
    });
  }

  open(noticeText = '🚪 你已抵达场景出口，请点击已点亮据点神行前往：') {
    this.isOpen = true;
    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
    if (this.noticeEl) this.noticeEl.innerText = noticeText;
    this._refreshNodes();
    if (this.modalEl) this.modalEl.classList.remove('hidden');
  }

  close(silent = false) {
    this.isOpen = false;
    globalEvents.emit('resetInput');
    if (!silent) {
      globalEvents.emit('resumeGame');
    }
    if (this.modalEl) this.modalEl.classList.add('hidden');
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
