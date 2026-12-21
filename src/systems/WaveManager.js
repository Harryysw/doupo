import { Stage1Data } from '../data/stages/stage1.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 关卡波次与场景管理器
 * 负责多幕场景切换、NPC 交互探索、炼药小游戏触发、死亡重试结算与波次推进
 */
export class WaveManager {
  constructor(dialogueSystem, alchemySystem) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.stageData = Stage1Data;
    this.currentWaveIndex = 0;
    this.player = null;
    this.enemies = [];
    this.npcs = [];

    // UI 节点
    this.stageTitleEl = document.getElementById('stage-title');
    this.objectiveEl = document.getElementById('quest-objective');
    this.clearModalEl = document.getElementById('stage-clear-modal');
    this.gameOverModalEl = document.getElementById('game-over-modal');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptTextEl = document.getElementById('interaction-text');

    this.currentTheme = 'mountain';

    this._bindEvents();
  }

  setContext(player, enemies, npcs) {
    this.player = player;
    this.enemies = enemies;
    this.npcs = npcs;
  }

  _bindEvents() {
    globalEvents.on('enemyDied', () => {
      this._checkWaveCompletion();
    });

    // 玩家死亡事件监听 (触发 Game Over 模态框)
    globalEvents.on('playerDied', () => {
      globalEvents.emit('pauseGame');
      globalEvents.emit('triggerScreenShake', 15);
      if (this.gameOverModalEl) {
        this.gameOverModalEl.classList.remove('hidden');
      }
    });

    // 死亡模态框按钮：原地复活
    const btnRevive = document.getElementById('btn-revive');
    if (btnRevive) {
      btnRevive.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        if (this.player) this.player.revive();
        globalEvents.emit('resumeGame');
      });
    }

    // 死亡模态框按钮：重战本幕
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        if (this.player) {
          this.player.x = 0;
          this.player.y = 0;
          this.player.revive();
        }
        globalEvents.emit('resumeGame');
        this._loadWave(this.currentWaveIndex);
      });
    }

    // 通关重启按钮
    const restartBtn = document.getElementById('btn-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }
  }

  start() {
    this.currentWaveIndex = 0;
    this._loadWave(0);
  }

  _loadWave(index) {
    if (index >= this.stageData.waves.length) {
      this._showStageClear();
      return;
    }

    const wave = this.stageData.waves[index];
    this.currentWaveIndex = index;
    this.currentTheme = wave.sceneTheme || 'mountain';

    // 1. 更新顶部任务栏
    if (this.stageTitleEl) this.stageTitleEl.innerText = wave.actTitle;
    if (this.objectiveEl) this.objectiveEl.innerText = wave.objective;

    // 2. 清空并生成本幕 NPC
    this.npcs.length = 0;
    if (wave.npcs) {
      for (const n of wave.npcs) {
        this.npcs.push(new NPC(this.player.x + n.x, this.player.y + n.y, n));
      }
    }

    // 3. 播放幕前引导对话
    this.dialogueSystem.start(wave.initialDialogues, () => {
      // 4. 若本幕为炼药互动，则触发炼药小游戏
      if (wave.triggerAlchemy && this.alchemySystem) {
        this.alchemySystem.start(() => {
          this._onWaveActionSuccess(wave);
        });
      } else {
        // 否则生成怪物
        this._spawnWaveEnemies(wave.spawns || []);
      }
    });
  }

  _spawnWaveEnemies(spawns) {
    this.enemies.length = 0;

    for (const sp of spawns) {
      const spawnX = this.player.x + sp.x;
      const spawnY = this.player.y + sp.y;

      let enemy;
      if (sp.type === 'jialienu') {
        enemy = new Boss(spawnX, spawnY, sp.type);
      } else {
        enemy = new Enemy(spawnX, spawnY, sp.type);
      }
      this.enemies.push(enemy);
    }
  }

  update(dt, input) {
    // 检查玩家靠近 NPC 的交互检测与 [F] 触发
    let nearbyNpc = null;
    for (const npc of this.npcs) {
      npc.update(dt, this.player);
      if (npc.isNearby) {
        nearbyNpc = npc;
      }
    }

    if (nearbyNpc) {
      if (this.promptEl) {
        this.promptEl.classList.remove('hidden');
        if (this.promptTextEl) {
          this.promptTextEl.innerText = `与 ${nearbyNpc.name} ${nearbyNpc.promptText}`;
        }
      }

      if (input.isJustPressed('KeyF')) {
        this.dialogueSystem.start(nearbyNpc.dialogues);
      }
    } else {
      if (this.promptEl) {
        this.promptEl.classList.add('hidden');
      }
    }
  }

  _checkWaveCompletion() {
    if (this.enemies.length === 0) return;
    const allDead = this.enemies.every((e) => e.isDead);
    if (!allDead) return;

    const wave = this.stageData.waves[this.currentWaveIndex];
    this._onWaveActionSuccess(wave);
  }

  _onWaveActionSuccess(wave) {
    // 当前波次/交互达成，播放过渡/突破对话
    this.dialogueSystem.start(wave.onCompleteDialogues, () => {
      if (wave.unlockSkills) {
        for (const s of wave.unlockSkills) {
          this.player.unlockSkill(s);
        }
      }

      if (wave.updateDouqiText) {
        this.player.douqiTitle = wave.updateDouqiText;
        globalEvents.emit('douqiTitleChanged', wave.updateDouqiText);
      }

      // 推进至下一幕
      this._loadWave(this.currentWaveIndex + 1);
    });
  }

  _showStageClear() {
    if (this.clearModalEl) {
      this.clearModalEl.classList.remove('hidden');
    }
    globalEvents.emit('pauseGame');
  }
}
