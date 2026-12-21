import { Stage1Data } from '../data/stages/stage1.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 区域与关卡探索管理器
 * 负责 5 大区域场景流转、地形碰撞同步、NPC 剧情抉择、采药与破坏拾取、Boss 战与通关结算
 */
export class WaveManager {
  constructor(dialogueSystem, alchemySystem, mapManager, inventorySystem) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.mapManager = mapManager;
    this.inventorySystem = inventorySystem;

    this.stageData = Stage1Data;
    this.currentZoneIndex = 0;
    this.player = null;
    this.enemies = [];
    this.npcs = [];
    this.props = [];

    // UI 节点
    this.stageTitleEl = document.getElementById('stage-title');
    this.objectiveEl = document.getElementById('quest-objective');
    this.clearModalEl = document.getElementById('stage-clear-modal');
    this.gameOverModalEl = document.getElementById('game-over-modal');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptTextEl = document.getElementById('interaction-text');

    this.currentTheme = 'hall';
    this.claimedRewards = new Set();

    this._bindEvents();
  }

  setContext(player, enemies, npcs, props) {
    this.player = player;
    this.enemies = enemies;
    this.npcs = npcs;
    this.props = props;
  }

  _bindEvents() {
    globalEvents.on('enemyDied', () => {
      this._checkWaveCompletion();
    });

    // 玩家死亡事件监听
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
        this.loadZone(this.currentZoneIndex);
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
    this.loadZone(0);
  }

  loadZone(zoneIndex) {
    if (zoneIndex >= this.stageData.zones.length) {
      this._showStageClear();
      return;
    }

    const zone = this.stageData.zones[zoneIndex];
    this.currentZoneIndex = zoneIndex;
    this.currentTheme = zone.sceneTheme || 'hall';

    // 1. 同步地图物理碰撞与边界
    if (this.mapManager) {
      this.mapManager.setZone(zone.zoneIndex, zone.bounds, zone.obstacles || []);
    }

    // 2. 重置主角位置到出生点
    if (this.player) {
      this.player.x = 0;
      this.player.y = 0;
      this.player.vx = 0;
      this.player.vy = 0;
    }

    // 3. 更新顶部任务栏
    if (this.stageTitleEl) this.stageTitleEl.innerText = zone.actTitle;
    if (this.objectiveEl) this.objectiveEl.innerText = zone.objective;

    // 4. 清空并生成本幕 NPC
    this.npcs.length = 0;
    if (zone.npcs) {
      for (const n of zone.npcs) {
        this.npcs.push(new NPC(n.x, n.y, n));
      }
    }

    // 5. 清空并生成场景道具与可采集物件
    this.props.length = 0;
    if (zone.props) {
      for (const p of zone.props) {
        this.props.push(new Prop(p.x, p.y, p));
      }
    }

    // 6. 生成怪物列表
    this._spawnZoneEnemies(zone.spawns || []);

    // 7. 播放幕前剧情
    this.dialogueSystem.start(zone.initialDialogues, () => {
      // 8. 若为炼药交互幕，则唤起炼药小游戏
      if (zone.triggerAlchemy && this.alchemySystem) {
        this.alchemySystem.start(() => {
          this._onZoneActionSuccess(zone);
        });
      }
    });
  }

  _spawnZoneEnemies(spawns) {
    this.enemies.length = 0;

    for (const sp of spawns) {
      let enemy;
      if (sp.type === 'jialienu') {
        enemy = new Boss(sp.x, sp.y, sp.type);
      } else {
        enemy = new Enemy(sp.x, sp.y, sp.type);
      }
      this.enemies.push(enemy);
    }
  }

  update(dt, input) {
    let activeInteract = null;

    // 1. 检查靠近 NPC 交互
    for (const npc of this.npcs) {
      npc.update(dt, this.player);
      if (npc.isNearby) {
        activeInteract = { type: 'npc', target: npc, text: `与 ${npc.name} ${npc.promptText}` };
      }
    }

    // 2. 检查靠近可采集药材与传送阵
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.isDead) continue;

      const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
      if (dist <= (p.interactRadius || 60)) {
        if (p.propType === 'herb') {
          activeInteract = { type: 'herb', target: p, index: i, text: `采集【${p.name}】` };
        } else if (p.propType === 'portal') {
          activeInteract = { type: 'portal', target: p, text: `${p.name}` };
        }
      }
    }

    // 3. 处理交互提示与 [F] 触发
    if (activeInteract) {
      if (this.promptEl) {
        this.promptEl.classList.remove('hidden');
        if (this.promptTextEl) this.promptTextEl.innerText = activeInteract.text;
      }

      if (input.isJustPressed('KeyF')) {
        if (activeInteract.type === 'npc') {
          const npc = activeInteract.target;
          this.dialogueSystem.start(npc.dialogues, () => {
            // 特殊商人NPC触发赠礼 (雅妃送金币与药)
            if (npc.id === 'yafei' && !this.claimedRewards.has('yafei')) {
              this.claimedRewards.add('yafei');
              if (this.inventorySystem) {
                this.inventorySystem.addCoins(300);
                this.inventorySystem.addPotions(2);
              }
            }
          });
        } else if (activeInteract.type === 'herb') {
          const prop = activeInteract.target;
          prop.isDead = true;
          if (this.inventorySystem) {
            this.inventorySystem.addHerb(prop.itemId);
          }
          globalEvents.emit('spawnEffect', {
            type: 'blast',
            x: prop.x,
            y: prop.y,
            radius: 30,
            color: '#2ed573'
          });
        } else if (activeInteract.type === 'portal') {
          const targetZone = activeInteract.target.targetZone;
          this.loadZone(targetZone);
        }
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

    const zone = this.stageData.zones[this.currentZoneIndex];
    this._onZoneActionSuccess(zone);
  }

  _onZoneActionSuccess(zone) {
    this.dialogueSystem.start(zone.onCompleteDialogues, () => {
      if (zone.unlockSkills) {
        for (const s of zone.unlockSkills) {
          this.player.unlockSkill(s);
        }
      }

      if (zone.updateDouqiText) {
        this.player.douqiTitle = zone.updateDouqiText;
        globalEvents.emit('douqiTitleChanged', zone.updateDouqiText);
      }

      // 如果是关底加列怒被杀，进入通关大结算
      if (zone.zoneIndex === 5) {
        this._showStageClear();
      }
    });
  }

  _showStageClear() {
    if (this.clearModalEl) {
      this.clearModalEl.classList.remove('hidden');
    }
    globalEvents.emit('pauseGame');
  }
}
