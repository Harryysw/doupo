import { globalEvents } from '../core/EventBus.js';

/**
 * 乌坦城生动地理舆图控制器
 * 支持场景出口自动呼出以及按 [M] 键随时查看方位；非战斗状态下可点击已解锁据点神行前往
 */
export class WorldMap {
  constructor(sceneManager, storyManager) {
    this.sceneManager = sceneManager;
    this.storyManager = storyManager;
    this.modalEl = document.getElementById('world-map-modal');
    this.closeBtnEl = document.getElementById('btn-close-map');
    this.noticeEl = document.getElementById('map-notice');
    this.nodeEls = document.querySelectorAll('.geo-node');

    this.isOpen = false;

    this._bindEvents();
  }

  _bindEvents() {
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

    // 支持按 [M] 或 [Escape] 快速切换/关闭大地图
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isOpen) {
        this.close();
        return;
      }
      if (e.code === 'KeyM') {
        if (this.isOpen) {
          this.close();
        } else if (this.sceneManager && !this.sceneManager.isModalBusy()) {
          this.open('🗺️ 乌坦城地理全图 (按 [M] 关闭)：点击已点亮据点可神行前往');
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

        // 战斗中禁止直接跨图逃课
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

  close() {
    this.isOpen = false;
    globalEvents.emit('resetInput');
    globalEvents.emit('resumeGame');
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
