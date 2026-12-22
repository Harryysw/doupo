import { SceneRegistry } from '../data/scenes/index.js';
import { StoryPhase } from '../core/StoryManager.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景按需加载与探索调度引擎 (SceneManager)
 * 驱动层级地图流转、场景出口触发大地图、剧情阶段状态机 (StoryPhase) 演进与持久化
 */
export class SceneManager {
  constructor(dialogueSystem, alchemySystem, mapManager, inventorySystem, storyManager) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.mapManager = mapManager;
    this.inventorySystem = inventorySystem;
    this.storyManager = storyManager;

    this.worldMap = null; // 稍后挂载 WorldMap 实例
    this.currentSceneId = 'xiao_plaza';
    this.currentSceneData = null;

    // 场景当前活跃实体列表 (进入动态创建，离开彻底释放)
    this.player = null;
    this.enemies = [];
    this.npcs = [];
    this.props = [];
    this.doors = [];

    // UI 挂载
    this.stageTitleEl = document.getElementById('stage-title');
    this.objectiveEl = document.getElementById('quest-objective');
    this.locationTagEl = document.getElementById('hud-location-tag');
    this.clearModalEl = document.getElementById('stage-clear-modal');
    this.gameOverModalEl = document.getElementById('game-over-modal');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptTextEl = document.getElementById('interaction-text');

    this._bindEvents();
  }

  setWorldMap(worldMap) {
    this.worldMap = worldMap;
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
   * 动态按需加载指定场景
   * 彻底卸载旧场景实体，按需构建新场景的阻挡、状态化 NPC、门禁与敌人
   */
  loadScene(sceneId, spawnPos = null) {
    const sceneFactory = SceneRegistry[sceneId];
    if (!sceneFactory) {
      console.error(`未找到场景定义: ${sceneId}`);
      return;
    }

    // 动态根据当前的剧情阶段 (StoryPhase) 产生场景数据
    const sceneData = typeof sceneFactory === 'function' ? sceneFactory(this.storyManager) : sceneFactory;

    this.currentSceneId = sceneId;
    this.currentSceneData = sceneData;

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

    // 3. 更新 HUD 任务与当前区域标签
    if (this.stageTitleEl) this.stageTitleEl.innerText = sceneData.name;
    if (this.locationTagEl) this.locationTagEl.innerText = `📍 ${sceneData.name.split('·')[0].trim()}`;
    if (this.objectiveEl) this.objectiveEl.innerText = this.storyManager.questObjective;

    // 4. 清理旧实体，按需实例化本场景状态化 NPC
    this.npcs.length = 0;
    if (sceneData.npcs) {
      for (const n of sceneData.npcs) {
        this.npcs.push(new NPC(n.x, n.y, n));
      }
    }

    // 5. 实例化门禁与道具
    this.props.length = 0;
    this.doors.length = 0;

    // 场景门禁 (可能直通室内，也可能是通往大地图的出口)
    if (sceneData.doors) {
      for (const d of sceneData.doors) {
        const doorProp = new Prop(d.x, d.y, {
          propType: 'portal',
          name: d.name,
          radius: d.radius || 32
        });
        doorProp.doorConfig = d;
        this.doors.push(doorProp);
        this.props.push(doorProp);
      }
    }

    // 常规场景道具 (草药、木箱)
    if (sceneData.props) {
      for (const p of sceneData.props) {
        // 如果该药草已经被采集过，不再重复生成
        if (p.propType === 'herb' && this.storyManager.gatheredHerbs.has(`${sceneId}_${p.itemId}_${p.x}`)) {
          continue;
        }
        const propEntity = new Prop(p.x, p.y, p);
        propEntity.herbKey = `${sceneId}_${p.itemId}_${p.x}`;
        this.props.push(propEntity);
      }
    }

    // 6. 敌人生成
    this.enemies.length = 0;
    if (sceneData.spawns && sceneData.spawns.length > 0) {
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

    // 7. 进入该场景时的引导剧情对白
    if (sceneData.initialDialogues) {
      this.dialogueSystem.start(sceneData.initialDialogues, () => {
        if (sceneData.triggerAlchemy && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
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
        // 测验石碑考核完毕，剧情演进至退婚大戏
        if (npc.id === 'test_stone_prologue' && this.storyManager.isPhase(StoryPhase.PHASE_0_PROLOGUE)) {
          this.storyManager.setPhase(StoryPhase.PHASE_1_DIVORCE, '测验完毕，云岚宗正堂来客！请穿过北门前往【萧家迎客厅】');
          this._refreshCurrentScene();
        }
        // 退婚名场面血书写毕，剧情演进至退婚落幕
        if (npc.id === 'nalan_hall' && this.storyManager.isPhase(StoryPhase.PHASE_1_DIVORCE)) {
          this.storyManager.setPhase(StoryPhase.PHASE_2_POST_DIVORCE, '已休纳兰嫣然！请走出大堂，前往【后山幽谷】避开纷扰');
          this._refreshCurrentScene();
        }
        // 雅妃交易完毕，剧情演进至成人礼大比
        if (npc.id === 'yafei_auction' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
          this.storyManager.setPhase(StoryPhase.PHASE_5_MARKET_TRADED, '已售出灵液获得丹药！请南下前往【萧家演武台】参加成人礼大比');
          if (this.inventorySystem) {
            this.inventorySystem.addCoins(300);
            this.inventorySystem.addPotions(2);
          }
          this._refreshCurrentScene();
        }
      });
    }

    // B. 采集药材
    else if (interact.type === 'herb') {
      const prop = interact.target;
      prop.isDead = true;
      if (prop.herbKey) {
        this.storyManager.gatheredHerbs.add(prop.herbKey);
      }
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

    // C. 场景出口与门禁
    else if (interact.type === 'door') {
      const doorCfg = interact.target.doorConfig;

      // 检查剧情阶段门禁锁 (Require Phase)
      if (doorCfg.requirePhase !== undefined && !this.storyManager.isPhaseAtLeast(doorCfg.requirePhase)) {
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

      // 如果该门是通往大地图的场景出口，自动呼出生动全景大地图！
      if (doorCfg.isExitToWorldMap) {
        if (this.worldMap) {
          this.worldMap.open('🚪 你已抵达场景出口，请点击乌坦城已解锁据点神行前往：');
        }
        return;
      }

      // 否则为室内直通门（如广场直通迎客堂），直接加载
      if (doorCfg.targetScene) {
        this.loadScene(doorCfg.targetScene, doorCfg.targetSpawn);
      }
    }
  }

  _refreshCurrentScene() {
    // 在不重置主角坐标的情况下刷新本场景 NPC 状态与台词
    const currentPos = { x: this.player.x, y: this.player.y };
    this.loadScene(this.currentSceneId, currentPos);
  }

  _checkSceneEnemiesClear() {
    if (this.enemies.length === 0) return;
    const allDead = this.enemies.every((e) => e.isDead);
    if (!allDead) return;

    const sceneData = this.currentSceneData;

    // 后山魔兽除尽，开启瀑布溶洞
    if (this.currentSceneId === 'xiao_mountain') {
      this.storyManager.setPhase(StoryPhase.PHASE_3_MOUNTAIN_TRAINED, '后山魔兽已除！请穿过瀑布进入【瀑布隐秘溶洞】');
    }
    // 演武台击败萧宁，开启地牢
    if (this.currentSceneId === 'xiao_arena') {
      this.storyManager.setPhase(StoryPhase.PHASE_6_ARENA_VICTORY, '已正面击垮萧宁！加列家族正在洗劫暗牢仓库，速去围剿！');
    }

    this._onSceneEventCompleted(sceneData);
  }

  _onSceneEventCompleted(sceneData) {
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

        // 炼药成功，开启坊市
        if (sceneData.id === 'xiao_cave') {
          this.storyManager.setPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS, '灵液已淬体完毕！请穿过密道前往乌坦城街市');
          this._refreshCurrentScene();
        }

        // 关底 Boss 斩杀，通关大结算
        if (sceneData.isFinalBossZone) {
          this.storyManager.setPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED);
          this._showStageClear();
        }
      });
    }
  }

  _showStageClear() {
    if (this.clearModalEl) {
      this.clearModalEl.classList.remove('hidden');
    }
    globalEvents.emit('pauseGame');
  }
}
