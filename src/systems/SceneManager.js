import { SceneRegistry } from '../data/scenes/index.js';
import { StoryPhase } from '../core/StoryManager.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景按需加载与探索调度引擎 (SceneManager)
 * 驱动层级地图流转、两段式演武台/两波次暗牢Boss战、采药与木箱持久化及境界真实成长
 */
export class SceneManager {
  constructor(dialogueSystem, alchemySystem, mapManager, inventorySystem, storyManager) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.mapManager = mapManager;
    this.inventorySystem = inventorySystem;
    this.storyManager = storyManager;

    this.worldMap = null;
    this.currentSceneId = 'xiao_plaza';
    this.currentSceneData = null;

    // 场景当前活跃实体列表
    this.player = null;
    this.enemies = [];
    this.npcs = [];
    this.props = [];
    this.doors = [];

    // 暗牢波次状态 (1 = 前排刀手+弩手, 2 = 加列怒Boss登场)
    this.dungeonWave = 0;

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

  isModalBusy() {
    return (
      (this.dialogueSystem && this.dialogueSystem.isActive) ||
      (this.alchemySystem && this.alchemySystem.isActive) ||
      (this.gameOverModalEl && !this.gameOverModalEl.classList.contains('hidden')) ||
      (this.clearModalEl && !this.clearModalEl.classList.contains('hidden'))
    );
  }

  hasActiveHostiles() {
    return this.enemies.some((e) => !e.isDead && !e.isOptional);
  }

  _bindEvents() {
    globalEvents.on('enemyDied', (enemy) => {
      if (this.currentSceneId === 'xiao_mountain' && enemy && enemy.type === 'wolf') {
        this.storyManager.mountainWolvesDefeated++;
        this._checkMountainTrialProgress();
      }
      this._checkSceneEnemiesClear();
    });

    // 木箱破坏持久化，避免重复刷金币/药水
    globalEvents.on('propDestroyed', (prop) => {
      if (prop && prop.propKey) {
        this.storyManager.brokenProps.add(prop.propKey);
      }
    });

    // 玩家死亡事件监听
    globalEvents.on('playerDied', () => {
      globalEvents.emit('pauseGame');
      globalEvents.emit('resetInput');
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
        globalEvents.emit('resetInput');
        globalEvents.emit('resumeGame');
      });
    }

    // 重战本场景
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        if (this.player) this.player.revive();
        globalEvents.emit('resetInput');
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

  loadScene(sceneId, spawnPos = null) {
    const sceneFactory = SceneRegistry[sceneId];
    if (!sceneFactory) {
      console.error(`未找到场景定义: ${sceneId}`);
      return;
    }

    const sceneData = typeof sceneFactory === 'function' ? sceneFactory(this.storyManager) : sceneFactory;

    this.currentSceneId = sceneId;
    this.currentSceneData = sceneData;
    this.dungeonWave = sceneId === 'jialie_dungeon' ? 1 : 0;

    // 通知全局清理旧场景残留投射物、特效与Boss血条
    globalEvents.emit('sceneChanged', { sceneId });

    // 1. 同步场景几何碰撞箱、视口边界与主题配色
    if (this.mapManager) {
      this.mapManager.setZone(sceneId, sceneData.bounds, sceneData.obstacles || [], sceneData.sceneTheme);
    }

    // 2. 将主角定位到指定或默认出生点
    if (this.player) {
      const pos = spawnPos || sceneData.defaultSpawn || { x: 0, y: 0 };
      this.player.x = pos.x;
      this.player.y = pos.y;
      this.player.vx = 0;
      this.player.vy = 0;
    }

    // 3. 更新 HUD 标题、地区与任务目标
    if (this.stageTitleEl) this.stageTitleEl.innerText = sceneData.name;
    if (this.locationTagEl) this.locationTagEl.innerText = `📍 ${sceneData.name.split('·')[0].trim()}`;
    if (sceneId === 'xiao_mountain' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED)) {
      this.storyManager.setObjective(this.storyManager.getMountainTrialObjective());
    } else if (this.objectiveEl) {
      this.objectiveEl.innerText = this.storyManager.questObjective;
    }

    // 4. 按需实例化本场景状态化 NPC
    this.npcs.length = 0;
    if (sceneData.npcs) {
      for (const n of sceneData.npcs) {
        this.npcs.push(new NPC(n.x, n.y, n));
      }
    }

    // 5. 实例化门禁与道具
    this.props.length = 0;
    this.doors.length = 0;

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

    if (sceneData.props) {
      for (const p of sceneData.props) {
        const key = `${sceneId}_${p.propType}_${p.itemId || p.dropItem || 'p'}_${p.x}_${p.y}`;
        if (p.propType === 'herb' && this.storyManager.gatheredHerbs.has(key)) continue;
        if (p.propType === 'crate' && this.storyManager.brokenProps.has(key)) continue;

        const propEntity = new Prop(p.x, p.y, p);
        propEntity.propKey = key;
        propEntity.herbKey = key;
        this.props.push(propEntity);
      }
    }

    // 6. 敌人生成
    this.enemies.length = 0;
    this._spawnEnemies(sceneData.spawns || []);

    // 7. 场景入场引导剧情对白
    if (sceneData.initialDialogues) {
      this.dialogueSystem.start(sceneData.initialDialogues, () => {
        if (sceneData.triggerAlchemy && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
          this.alchemySystem.start((result) => {
            if (result && result.quality === 'perfect' && this.inventorySystem) {
              this.inventorySystem.addPotions(1);
            }
            this._onSceneEventCompleted(sceneData);
          });
        }
      });
    }
  }

  _spawnEnemies(spawns) {
    for (const sp of spawns) {
      const enemy = sp.type === 'jialienu'
        ? new Boss(sp.x, sp.y, sp.type)
        : new Enemy(sp.x, sp.y, sp.type);
      this.enemies.push(enemy);
    }
  }

  update(dt, input) {
    let activeInteract = null;
    let bestDist = Infinity;

    // 1. 寻找距离最近的 NPC
    for (const npc of this.npcs) {
      npc.update(dt, this.player);
      if (npc.isNearby) {
        const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
        if (d < bestDist) {
          bestDist = d;
          activeInteract = { type: 'npc', target: npc, text: `与 ${npc.name} ${npc.promptText}` };
        }
      }
    }

    // 2. 寻找距离最近的草药或门禁
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.isDead) continue;

      const dist = Math.hypot(this.player.x - p.x, this.player.y - p.y);
      if (dist <= (p.interactRadius || 65) && dist < bestDist) {
        if (p.propType === 'herb') {
          bestDist = dist;
          activeInteract = { type: 'herb', target: p, text: `采集【${p.name}】` };
        } else if (p.propType === 'portal' && p.doorConfig) {
          bestDist = dist;
          activeInteract = { type: 'door', target: p, text: `${p.name}` };
        }
      }
    }

    // 3. 显示提示与 [F] 触发
    if (activeInteract) {
      if (this.promptEl) {
        this.promptEl.classList.remove('hidden');
        if (this.promptTextEl) this.promptTextEl.innerText = activeInteract.text;
      }

      if (input.isJustPressed('KeyF')) {
        this._handleInteraction(activeInteract);
      }
    } else if (this.promptEl) {
      this.promptEl.classList.add('hidden');
    }
  }

  _handleInteraction(interact) {
    // A. 与 NPC 对话与剧情/商店交互
    if (interact.type === 'npc') {
      const npc = interact.target;

      // 拍卖场丹药柜台：80金币购回春散
      if (npc.id === 'auction_potion_shop') {
        if (this.inventorySystem.spendCoins(80)) {
          this.inventorySystem.addPotions(1);
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: '-80金币 → +1 回春散', color: '#2ed573', size: 17 });
        } else {
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: '金币不足 (需 80 金币)', color: '#ff4757', size: 16 });
        }
        return;
      }

      // 拍卖场宝物柜台：150金币购【洗骨护心玉】(永久 +30 气血上限)
      if (npc.id === 'auction_jade_shop') {
        if (this.storyManager.hasFlag('bought_jade')) {
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: '护心玉已佩戴生效！', color: '#ffa502', size: 16 });
          return;
        }
        if (this.inventorySystem.spendCoins(150)) {
          this.storyManager.addFlag('bought_jade');
          this.player.addBonusMaxHp(30);
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: '佩戴洗骨护心玉! 气血上限 +30', color: '#ffa502', size: 18 });
          this._refreshCurrentScene();
        } else {
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: '金币不足 (需 150 金币)', color: '#ff4757', size: 16 });
        }
        return;
      }

      this.dialogueSystem.start(npc.dialogues, () => {
        // 1. 魔石碑测验完毕 -> 开启正堂退婚
        if (npc.id === 'test_stone_prologue' && this.storyManager.isPhase(StoryPhase.PHASE_0_PROLOGUE)) {
          this.storyManager.setPhase(StoryPhase.PHASE_1_DIVORCE, '测验完毕，云岚宗正堂来客！请穿过北门前往【萧家迎客厅】');
          this._refreshCurrentScene();
        }
        // 2. 退婚血书写毕 -> 开启后山幽谷
        if (npc.id === 'nalan_hall' && this.storyManager.isPhase(StoryPhase.PHASE_1_DIVORCE)) {
          this.storyManager.setPhase(StoryPhase.PHASE_2_POST_DIVORCE, '已休纳兰嫣然！走出正堂按 [M] 或走南门出口前往【萧家后山幽谷】');
          this._refreshCurrentScene();
        }
        // 3. 雅妃交易完毕 -> 获金币与回春散 + 开启丹药补给与成人礼演武台
        if (npc.id === 'yafei_auction' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
          this.storyManager.setPhase(StoryPhase.PHASE_5_MARKET_TRADED, '已售出灵液！可在柜台补给丹药/护心玉，再南下前往【萧家演武台】');
          if (this.inventorySystem) {
            this.inventorySystem.addCoins(300);
            this.inventorySystem.addPotions(2);
          }
          this._refreshCurrentScene();
        }
        // 4. 演武台魔石碑验真 -> 震惊全族后正式开战刷出萧宁！
        if (npc.id === 'test_stone_arena' && this.storyManager.isPhase(StoryPhase.PHASE_5_MARKET_TRADED) && !this.storyManager.hasFlag('arena_verified')) {
          this.storyManager.addFlag('arena_verified');
          this.storyManager.setObjective('成人礼擂台战：击溃服用增气丹的萧宁与跟班！');
          if (this.currentSceneData && this.currentSceneData.arenaBattleSpawns) {
            this._spawnEnemies(this.currentSceneData.arenaBattleSpawns);
            globalEvents.emit('triggerScreenShake', 10);
          }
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
        this.inventorySystem.addHerb(prop.itemId, prop.x, prop.y);
      }
      globalEvents.emit('spawnEffect', {
        type: 'blast',
        x: prop.x,
        y: prop.y,
        radius: 34,
        color: '#2ed573'
      });

      if (this.currentSceneId === 'xiao_mountain') {
        this._checkMountainTrialProgress();
      }
    }

    // C. 场景出口与门禁
    else if (interact.type === 'door') {
      const doorCfg = interact.target.doorConfig;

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

      if (doorCfg.isExitToWorldMap) {
        if (this.worldMap) {
          this.worldMap.open('🚪 你已抵达场景出口，请点击乌坦城已解锁据点神行前往：');
        }
        return;
      }

      if (doorCfg.targetScene) {
        this.loadScene(doorCfg.targetScene, doorCfg.targetSpawn);
      }
    }
  }

  _checkMountainTrialProgress() {
    if (this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED)) return;

    if (this.storyManager.isMountainTrialReady()) {
      this.storyManager.setPhase(
        StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        '灵草已齐、赤尾狼已除！指间黑戒异动，请前往南侧瀑布进入【隐秘溶洞】'
      );
      this.dialogueSystem.start([
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【指间黑色古戒微微发烫】“紫叶兰草与洗髓花皆已采齐，赤尾狼也肃清了……瀑布后方竟传出一股奇异波动，去看看！”'
        }
      ]);
    } else {
      this.storyManager.setObjective(this.storyManager.getMountainTrialObjective());
    }
  }

  _refreshCurrentScene() {
    const currentPos = { x: this.player.x, y: this.player.y };
    this.loadScene(this.currentSceneId, currentPos);
  }

  _checkSceneEnemiesClear() {
    const mandatoryEnemies = this.enemies.filter((e) => !e.isOptional);
    if (mandatoryEnemies.length === 0) return;
    const allDead = mandatoryEnemies.every((e) => e.isDead);
    if (!allDead) return;

    const sceneData = this.currentSceneData;

    // 1. 加列暗牢第一波小怪清完 -> 触发第二波 Boss 加列怒暴怒登场！
    if (this.currentSceneId === 'jialie_dungeon' && this.dungeonWave === 1) {
      this.dungeonWave = 2;
      this.storyManager.setObjective('关底决战：用 [E]八极崩 击碎加列怒的蓝色霸体，斩杀一星斗师！');
      this.dialogueSystem.start(sceneData.bossIntroDialogues, () => {
        this._spawnEnemies(sceneData.bossSpawns || []);
        globalEvents.emit('triggerScreenShake', 12);
      });
      return;
    }

    // 2. 演武台击败萧宁 -> 突破斗之气九段，解锁 [R]吹火掌
    if (this.currentSceneId === 'xiao_arena' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY)) {
      this.storyManager.setPhase(StoryPhase.PHASE_6_ARENA_VICTORY, '已正面击垮萧宁！加列家族正洗劫暗牢仓库，请南下围剿加列怒！');
      this._onSceneEventCompleted(sceneData);
      return;
    }

    // 3. 加列暗牢斩杀加列怒 -> 晋升一星斗者，通关结算
    if (this.currentSceneId === 'jialie_dungeon' && this.dungeonWave === 2) {
      this._onSceneEventCompleted(sceneData);
    }
  }

  _onSceneEventCompleted(sceneData) {
    if (!sceneData) return;

    const finalize = () => {
      if (sceneData.unlockSkills) {
        for (const s of sceneData.unlockSkills) {
          this.player.unlockSkill(s);
        }
      }

      if (sceneData.upgradeRealmId) {
        this.player.setRealm(sceneData.upgradeRealmId, true);
      } else if (sceneData.updateDouqiText) {
        this.player.douqiTitle = sceneData.updateDouqiText;
        globalEvents.emit('douqiTitleChanged', sceneData.updateDouqiText);
      }

      if (sceneData.id === 'xiao_cave') {
        this.storyManager.setPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS, '灵液淬体突破七段！请穿过南侧密道或按 [M] 前往【乌坦城坊市 / 米特尔拍卖场】');
        this._refreshCurrentScene();
      }

      if (sceneData.isFinalBossZone) {
        this.storyManager.setPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED, '第一关通关！晋升【一星斗者】，踏向魔兽山脉！');
        this._showStageClear();
      }
    };

    if (sceneData.onCompleteDialogues) {
      this.dialogueSystem.start(sceneData.onCompleteDialogues, finalize);
    } else {
      finalize();
    }
  }

  _showStageClear() {
    if (this.clearModalEl) {
      this.clearModalEl.classList.remove('hidden');
    }
    globalEvents.emit('pauseGame');
    globalEvents.emit('resetInput');
  }
}
