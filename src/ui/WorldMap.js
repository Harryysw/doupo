import { globalEvents } from '../core/EventBus.js';

/**
 * 乌坦城全域地图控制器
 * 支持随时按 [M] 打开舆图、据点解锁状态更新与点击据点神行传送
 */
export class WorldMap {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.modalEl = document.getElementById('world-map-modal');
    this.openBtnEl = document.getElementById('btn-open-map');
    this.closeBtnEl = document.getElementById('btn-close-map');
    this.nodeEls = document.querySelectorAll('.map-node');

    this.isOpen = false;

    this._bindEvents();
  }

  _bindEvents() {
    // 点击 HUD 地图按钮
    if (this.openBtnEl) {
      this.openBtnEl.addEventListener('click', () => this.open());
    }

    // 关闭地图
    if (this.closeBtnEl) {
      this.closeBtnEl.addEventListener('click', () => this.close());
    }

    // 按 [M] 键切换地图打开/关闭
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM') {
        if (this.isOpen) {
          this.close();
        } else {
          this.open();
        }
      }
    });

    // 点击据点卡片进行传送
    this.nodeEls.forEach((node) => {
      node.addEventListener('click', () => {
        if (!node.classList.contains('unlocked')) return;

        const targetSceneId = node.dataset.scene;
        if (targetSceneId && this.sceneManager) {
          this.close();
          this.sceneManager.loadScene(targetSceneId);
        }
      });
    });
  }

  open() {
    this.isOpen = true;
    globalEvents.emit('pauseGame');
    this._refreshNodes();
    if (this.modalEl) this.modalEl.classList.remove('hidden');
  }

  close() {
    this.isOpen = false;
    globalEvents.emit('resumeGame');
    if (this.modalEl) this.modalEl.classList.add('hidden');
  }

  _refreshNodes() {
    if (!this.sceneManager) return;

    // 获取当前已解锁/已到访的场景集合
    const unlockedScenes = this.sceneManager.getUnlockedScenes();
    const currentScene = this.sceneManager.currentSceneId;

    this.nodeEls.forEach((node) => {
      const sceneId = node.dataset.scene;
      const isUnlocked = unlockedScenes.has(sceneId);

      if (isUnlocked) {
        node.classList.add('unlocked');
      } else {
        node.classList.remove('unlocked');
      }

      if (sceneId === currentScene) {
        node.classList.add('current');
      } else {
        node.classList.remove('current');
      }
    });
  }
}
