import { SceneRegistry } from '../data/scenes/index.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景按需加载与探索调度引擎 (SceneManager)
 * 驱动层级地图流转 (Hub与子场景)、双向互通门禁、任务状态树 (Quest Flags)、动态卸载与按需实例化
 */
export class SceneManager {
  constructor(dialogueSystem, alchemySystem, mapManager, inventorySystem) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.mapManager = mapManager;
    this.inventorySystem = inventorySystem;

    this.currentSceneId = 'xiao_plaza';
    this.currentSceneData = null;

    // 全局任务标志状态树 (跨场景记忆持久化)
    this.questFlags = new Set();
    this.clearedScenes = new Set();
    this.firstVisitScenes = new Set(['xiao_plaza']);
    this.claimedNpcRewards = new Set();

    // 场景当前活跃实体列表
    this.player = null;
    this.enemies = [];
    this.npcs = [];
    this.props = [];
    this.doors = [];

    // UI 挂载
    this.stageTitleEl = document.getElementById('stage-title');
    this.objectiveEl = document.getElementById('quest-objective');
    this.clearModalEl = document.getElementById('stage-clear-modal');
    this.gameOverModalEl = document.getElementById('game-over-modal');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptTextEl = document.getElementById('interaction-text');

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
      this._checkSceneEnemiesClear();
    });

    // 玩家死亡事件监听
    globalEvents.on('playerDied', () => {
      globalEvents.emit('pauseGame');
      globalEvents.emit('triggerScreenShake', 15);
      if (this.gameOverModalEl) {
        this.gameOverModalEl.classList.remove('hidden');
      }
    });

    // 原地复活
    const btnRevive = document.getElementById('btn-revive');
    if (btnRevive) {
      btnRevive.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        if (this.player) this.player.revive();
        globalEvents.emit('resumeGame');
      });
    }

    // 重战本场景
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        if (this.player) this.player.revive();
        globalEvents.emit('resumeGame');
        this.loadScene(this.currentSceneId);
      });
    }

    // 通关重开
    const restartBtn = document.getElementById('btn-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }
  }

  start() {
    this.loadScene('xiao_plaza', { x: 0, y: 120 });
  }

  /**
   * 返回当前所有已解锁可神行前往的场景集合
   */
  getUnlockedScenes() {
    const unlocked = new Set(this.firstVisitScenes);
    unlocked.add('xiao_plaza');

    if (this.questFlags.has('tested_stone')) unlocked.add('xiao_hall');
    if (this.questFlags.has('divorced_nalan')) unlocked.add('xiao_mountain');
    if (this.questFlags.has('cleared_mountain')) unlocked.add('xiao_cave');
    if (this.questFlags.has('brewed_potion')) {
      unlocked.add('wutan_street');
      unlocked.add('wutan_auction');
    }
    if (this.questFlags.has('traded_with_yafei')) unlocked.add('xiao_arena');
    if (this.questFlags.has('defeated_xiaoning')) unlocked.add('jialie_dungeon');

    return unlocked;
  }

  /**
   * 动态按需加载指定场景
   * 彻底卸载旧场景实体，按需构建新场景的阻挡、NPC、门禁与敌人
   */
  loadScene(sceneId, spawnPos = null) {
    const sceneData = SceneRegistry[sceneId];
    if (!sceneData) {
      console.error(`未找到场景定义: ${sceneId}`);
      return;
    }

    this.currentSceneId = sceneId;
    this.currentSceneData = sceneData;
    this.firstVisitScenes.add(sceneId);

    // 1. 同步场景几何碰撞箱与视口边界
    if (this.mapManager) {
      this.mapManager.setZone(sceneId, sceneData.bounds, sceneData.obstacles || []);
    }

    // 2. 将主角定位到门禁出口指定坐标
    if (this.player) {
      const pos = spawnPos || { x: 0, y: 0 };
      this.player.x = pos.x;
      this.player.y = pos.y;
      this.player.vx = 0;
      this.player.vy = 0;
    }

    // 3. 更新顶部任务栏
    if (this.stageTitleEl) this.stageTitleEl.innerText = sceneData.name;
    if (this.objectiveEl) this.objectiveEl.innerText = this._getDynamicObjective(sceneData);

    // 4. 清理旧实体，按需实例化本场景 NPC
    this.npcs.length = 0;
    if (sceneData.npcs) {
      for (const n of sceneData.npcs) {
        this.npcs.push(new NPC(n.x, n.y, n));
      }
    }

    // 5. 实例化门禁与道具
    this.props.length = 0;
    this.doors.length = 0;

    // 门禁传送门
    if (sceneData.doors) {
      for (const d of sceneData.doors) {
        const doorProp = new Prop(d.x, d.y, {
          propType: 'portal',
          name: d.name,
          radius: d.radius || 30
        });
        doorProp.doorConfig = d;
        this.doors.push(doorProp);
        this.props.push(doorProp);
      }
    }

    // 常规场景道具 (草药、木箱)
    if (sceneData.props) {
      for (const p of sceneData.props) {
        this.props.push(new Prop(p.x, p.y, p));
      }
    }

    // 6. 敌人生成 (已通关场景不再重复刷怪)
    this.enemies.length = 0;
    if (!this.clearedScenes.has(sceneId) && sceneData.spawns && sceneData.spawns.length > 0) {
      for (const sp of sceneData.spawns) {
        let enemy;
        if (sp.type === 'jialienu') {
          enemy = new Boss(sp.x, sp.y, sp.type);
        } else {
          enemy = new Enemy(sp.x, sp.y, sp.type);
        }
        this.enemies.push(enemy);
      }
    }

    // 7. 首次进入该场景时播放剧情对白
    if (sceneData.initialDialogues) {
      this.dialogueSystem.start(sceneData.initialDialogues, () => {
        if (sceneData.triggerAlchemy && !this.questFlags.has('brewed_potion')) {
          this.alchemySystem.start(() => {
            this._onSceneEventCompleted(sceneData);
          });
        }
      });
    }
  }

  update(dt, input) {
    let activeInteract = null;

    // 1. 检查靠近 NPC
    for (const npc of this.npcs) {
      npc.update(dt, this.player);
      if (npc.isNearby) {
        activeInteract = { type: 'npc', target: npc, text: `与 ${npc.name} ${npc.promptText}` };
      }
    }

    // 2. 检查靠近草药、木箱与门禁
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.isDead) continue;

      const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
      if (dist <= (p.interactRadius || 60)) {
        if (p.propType === 'herb') {
          activeInteract = { type: 'herb', target: p, text: `采集【${p.name}】` };
        } else if (p.propType === 'portal' && p.doorConfig) {
          activeInteract = { type: 'door', target: p, text: `${p.name}` };
        }
      }
    }

    // 3. 处理交互提示与 [F] 触发逻辑
    if (activeInteract) {
      if (this.promptEl) {
        this.promptEl.classList.remove('hidden');
        if (this.promptTextEl) this.promptTextEl.innerText = activeInteract.text;
      }

      if (input.isJustPressed('KeyF')) {
        this._handleInteraction(activeInteract);
      }
    } else {
      if (this.promptEl) {
        this.promptEl.classList.add('hidden');
      }
    }
  }

  _handleInteraction(interact) {
    // A. 与 NPC 对话
    if (interact.type === 'npc') {
      const npc = interact.target;
      this.dialogueSystem.start(npc.dialogues, () => {
        if (npc.id === 'test_stone_prologue') {
          this.questFlags.add('tested_stone');
          this._updateObjective('测验完毕，云岚宗正堂来客！请穿过北门前往【迎客正堂】');
        }
        if (npc.id === 'nalan_hall') {
          this.questFlags.add('divorced_nalan');
          this._updateObjective('已休纳兰嫣然！请走出大堂，前往【后山幽谷】避开喧嚣');
        }
        if (npc.id === 'yafei_auction' && !this.claimedNpcRewards.has('yafei')) {
          this.claimedNpcRewards.add('yafei');
          this.questFlags.add('traded_with_yafei');
          if (this.inventorySystem) {
            this.inventorySystem.addCoins(300);
            this.inventorySystem.addPotions(2);
          }
          this._updateObjective('成功出售极品灵液！请南下前往【萧家演武台】参加成人礼大比');
        }
      });
    }

    // B. 采集药材
    else if (interact.type === 'herb') {
      const prop = interact.target;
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
    }

    // C. 穿过场景门禁 (带任务锁与双向回溯)
    else if (interact.type === 'door') {
      const doorCfg = interact.target.doorConfig;

      if (doorCfg.requireFlag && !this.questFlags.has(doorCfg.requireFlag)) {
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 30,
          text: doorCfg.lockedReason || '尚未完成当前场景目标，无法通行！',
          color: '#ff4757',
          size: 16
        });
        globalEvents.emit('triggerScreenShake', 4);
        return;
      }

      this.loadScene(doorCfg.targetScene, doorCfg.targetSpawn);
    }
  }

  _checkSceneEnemiesClear() {
    if (this.enemies.length === 0) return;
    const allDead = this.enemies.every((e) => e.isDead);
    if (!allDead) return;

    this.clearedScenes.add(this.currentSceneId);
    const sceneData = this.currentSceneData;
    this._onSceneEventCompleted(sceneData);
  }

  _onSceneEventCompleted(sceneData) {
    if (sceneData.setFlagOnClear) {
      this.questFlags.add(sceneData.setFlagOnClear);
    }

    if (sceneData.onCompleteDialogues) {
      this.dialogueSystem.start(sceneData.onCompleteDialogues, () => {
        if (sceneData.unlockSkills) {
          for (const s of sceneData.unlockSkills) {
            this.player.unlockSkill(s);
          }
        }

        if (sceneData.updateDouqiText) {
          this.player.douqiTitle = sceneData.updateDouqiText;
          globalEvents.emit('douqiTitleChanged', sceneData.updateDouqiText);
        }

        if (sceneData.isFinalBossZone) {
          this._showStageClear();
        }
      });
    }
  }

  _updateObjective(text) {
    if (this.objectiveEl) this.objectiveEl.innerText = text;
  }

  _getDynamicObjective(sceneData) {
    switch (sceneData.id) {
      case 'xiao_plaza':
        return this.questFlags.has('tested_stone') ? '请穿过正门前往【迎客正堂】' : '手抚中央魔石碑，进行斗气测验';
      case 'xiao_hall':
        return '直面纳兰嫣然，立下三年之约血书休书！';
      case 'xiao_mountain':
        return '与薰儿对话，采集草药，肃清林间赤尾狼';
      case 'xiao_cave':
        return '在药老指导下控温炼制【筑基灵液】';
      case 'wutan_street':
        return '穿过坊市，前往街道东侧【米特尔拍卖场】';
      case 'wutan_auction':
        return '与雅妃对话出售灵液，换取金币与回春散';
      case 'xiao_arena':
        return '在测验石碑亮明境界，擂台对决击垮萧宁！';
      case 'jialie_dungeon':
        return '突入仓库暗牢，破除霸体斩杀首领加列怒！';
      default:
        return '探索当前场景';
    }
  }

  _showStageClear() {
    if (this.clearModalEl) {
      this.clearModalEl.classList.remove('hidden');
    }
    globalEvents.emit('pauseGame');
  }
}
