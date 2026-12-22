import { globalEvents } from '../core/EventBus.js';

/**
 * 乌坦城生动地理舆图控制器
 * 严格遵循真实空间方位，当玩家移动至场景出口时自动呼出，支持点击解锁据点神行前往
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
    // 关闭地图
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

    // 点击已解锁地理据点进行神行传送
    this.nodeEls.forEach((node) => {
      node.addEventListener('click', () => {
        if (!node.classList.contains('unlocked')) {
          globalEvents.emit('spawnDamageText', {
            x: 0,
            y: 0,
            text: '该区域尚未随剧情发展开放！',
            color: '#ff4757'
          });
          return;
        }

        const targetSceneId = node.dataset.scene;
        if (targetSceneId && this.sceneManager) {
          this.close();
          this.sceneManager.loadScene(targetSceneId);
        }
      });
    });
  }

  open(noticeText = '🚪 你已抵达场景出口，请点击已点亮据点神行前往：') {
    this.isOpen = true;
    globalEvents.emit('pauseGame');
    if (this.noticeEl) this.noticeEl.innerText = noticeText;
    this._refreshNodes();
    if (this.modalEl) this.modalEl.classList.remove('hidden');
  }

  close() {
    this.isOpen = false;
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

      // 1. 解锁状态
      if (isUnlocked) {
        node.classList.add('unlocked');
      } else {
        node.classList.remove('unlocked');
      }

      // 2. 当前位置状态
      if (isCurrent) {
        node.classList.add('current');
      } else {
        node.classList.remove('current');
      }

      // 3. 当前主线指引标记
      if (isQuestTarget && !isCurrent) {
        node.classList.add('quest-target');
      } else {
        node.classList.remove('quest-target');
      }
    });
  }
}
