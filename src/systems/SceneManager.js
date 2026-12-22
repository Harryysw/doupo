import { SceneRegistry } from '../data/scenes/index.js';
import { StoryPhase } from '../core/StoryManager.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景按需加载与探索调度引擎 (SceneManager)
 * 驱动层级地图流转、入场自动过场演出(Cutscene)、两段式演武台/两波次暗牢Boss战与境界成长
 */
export class SceneManager {
  constructor(dialogueSystem, alchemySystem, mapManager, inventorySystem, storyManager) {
    this.dialogueSystem = dialogueSystem;
    this.alchemySystem = alchemySystem;
    this.mapManager = mapManager;
    this.inventorySystem = inventorySystem;
    this.storyManager = storyManager;

    this.worldMap = null;
    this.gameMenu = null;
    this.saveManager = null;
    this._hasStarted = false;
    this.currentSceneId = 'xiao_plaza';
    this.currentSceneData = null;

    this.player = null;
    this.enemies = [];
    this.npcs = [];
    this.props = [];
    this.doors = [];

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

  _isSparringScene(sceneId) {
    return sceneId === 'xiao_arena' || sceneId === 'canaan_exam';
  }

  _getNearestSafeScene() {
    if (this.storyManager.isSceneUnlocked('xiao_cave')) return 'xiao_cave';
    if (this.storyManager.isSceneUnlocked('xiao_mountain')) return 'xiao_mountain';
    return 'xiao_plaza';
  }

  _applyLethalPenalty() {
    if (!this.inventorySystem) return;
    const loss = Math.min(30, Math.floor(this.inventorySystem.coins * 0.1));
    if (loss > 0) {
      this.inventorySystem.spendCoins(loss);
    }
  }

  onPlayerBreakthrough(newRealmId) {
    if (newRealmId === 'douzhe_1' && this.storyManager.isPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED)) {
      this.storyManager.addFlag('douzhe_breakthrough_done');
      this.storyManager.setObjective('已凝聚气旋晋升【一星斗者】！前往【迦南学院招生点】接受考核与导师切磋');
      this._autoSave();
    } else if (newRealmId === 'qi_7' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this.storyManager.setObjective('已破境【斗之气：七段】！前往乌坦坊市与米特尔拍卖场鉴宝采购，备战成人大比');
      this._autoSave();
    } else if (newRealmId === 'qi_9' && this.storyManager.isPhase(StoryPhase.PHASE_6_ARENA_VICTORY)) {
      this.storyManager.setObjective('已破境【斗之气：九段】！趁夜潜入【加列别院仓库】暗杀柳席、决战加列怒');
      this._autoSave();
    }
  }

  setWorldMap(worldMap) {
    this.worldMap = worldMap;
  }

  setGameMenu(gameMenu) {
    this.gameMenu = gameMenu;
  }

  setSaveManager(saveManager) {
    this.saveManager = saveManager;
  }

  _autoSave() {
    if (!this.saveManager || !this._hasStarted) return;
    this.saveManager.saveToSlot('auto', {
      player: this.player,
      storyManager: this.storyManager,
      inventorySystem: this.inventorySystem,
      sceneManager: this
    });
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
      (this.gameMenu && this.gameMenu.isOpen) ||
      (this.gameOverModalEl && !this.gameOverModalEl.classList.contains('hidden')) ||
      (this.clearModalEl && !this.clearModalEl.classList.contains('hidden'))
    );
  }

  hasActiveHostiles() {
    return this.enemies.some((e) => !e.isDead && !e.isOptional);
  }

  _bindEvents() {
    globalEvents.on('enemyDied', (enemy) => {
      if (enemy && enemy.type !== 'dummy' && this.player) {
        const expMap = { xiaoning: 150, liuxi: 130, jialienu: 180, ruolin: 140 };
        const expGain = expMap[enemy.type] || 45;
        this.player.gainExp(expGain, `击败${enemy.name}`);
      }
      if (this.currentSceneId === 'xiao_mountain' && enemy && enemy.type === 'wolf') {
        this.storyManager.mountainWolvesDefeated++;
        this._checkMountainTrialProgress();
      }
      if (enemy && enemy.type === 'liuxi' && !this.storyManager.hasFlag('liuxi_slain')) {
        this.storyManager.addFlag('liuxi_slain');
        if (this.inventorySystem) this.inventorySystem.addCoins(100);
        globalEvents.emit('spawnDamageText', {
          x: enemy.x,
          y: enemy.y - 24,
          text: '斩杀柳席! 缴获 +100 金币',
          color: '#ffa502',
          size: 18
        });
      }
      this._checkSceneEnemiesClear();
    });

    globalEvents.on('propDestroyed', (prop) => {
      if (prop && prop.propKey) {
        this.storyManager.brokenProps.add(prop.propKey);
      }
    });

    globalEvents.on('playerDied', () => {
      globalEvents.emit('pauseGame');
      globalEvents.emit('resetInput');
      globalEvents.emit('triggerScreenShake', 15);

      const isSparring = this._isSparringScene(this.currentSceneId);
      const titleEl = document.getElementById('dead-title');
      const descEl = document.getElementById('dead-desc');
      const btnReviveEl = document.getElementById('btn-revive');
      const btnRetryEl = document.getElementById('btn-retry');

      if (isSparring) {
        if (titleEl) titleEl.innerText = '力竭认输 · 点到为止';
        if (descEl) descEl.innerText = '这场切磋你已力竭，对手收招停手（无战败惩罚）。你可立刻调息重战，或先退回萧家后山打坐苦修、磨练斗技后再来挑战！';
        if (btnReviveEl) btnReviveEl.innerText = '退回后山 · 休整练功';
        if (btnRetryEl) btnRetryEl.innerText = '调息片刻 · 重新切磋';
      } else {
        const loss = Math.min(30, Math.floor((this.inventorySystem ? this.inventorySystem.coins : 0) * 0.1));
        if (titleEl) titleEl.innerText = '经脉重创 · 药老护脉';
        if (descEl) descEl.innerText = `你在生死搏杀中重伤倒地，药老燃动一丝灵魂力强行护脉突围（疗伤耗费 ${loss} 金币，附带【经脉暗伤】攻-10%，打坐吐纳或服回春散可愈，且本场强敌血量重置）。`;
        if (btnReviveEl) btnReviveEl.innerText = '药老护脉 · 退回安全点';
        if (btnRetryEl) btnRetryEl.innerText = '稳住心神 · 重战本幕';
      }

      if (this.gameOverModalEl) {
        this.gameOverModalEl.classList.remove('hidden');
      }
    });

    const btnRevive = document.getElementById('btn-revive');
    if (btnRevive) {
      btnRevive.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        const isSparring = this._isSparringScene(this.currentSceneId);
        const safeScene = this._getNearestSafeScene();
        if (isSparring) {
          if (this.player) this.player.revive(1.0, 1.0, false);
        } else {
          this._applyLethalPenalty();
          if (this.player) this.player.revive(0.5, 0.0, true);
        }
        globalEvents.emit('resetInput');
        globalEvents.emit('resumeGame');
        this.loadScene(safeScene);
      });
    }

    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        if (this.gameOverModalEl) this.gameOverModalEl.classList.add('hidden');
        const isSparring = this._isSparringScene(this.currentSceneId);
        if (isSparring) {
          if (this.player) this.player.revive(1.0, 1.0, false);
        } else {
          this._applyLethalPenalty();
          if (this.player) this.player.revive(0.65, 0.25, true);
        }
        globalEvents.emit('resetInput');
        globalEvents.emit('resumeGame');
        this.loadScene(this.currentSceneId);
      });
    }

    const restartBtn = document.getElementById('btn-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }
  }

  start() {
    this.loadScene('xiao_plaza', { x: 0, y: 120 });
    this._hasStarted = true;
  }

  loadScene(sceneId, spawnPos = null, isSilentRefresh = false) {
    const sceneFactory = SceneRegistry[sceneId];
    if (!sceneFactory) {
      console.error(`未找到场景定义: ${sceneId}`);
      return;
    }

    const sceneData = typeof sceneFactory === 'function' ? sceneFactory(this.storyManager) : sceneFactory;

    this.currentSceneId = sceneId;
    this.currentSceneData = sceneData;
    this.dungeonWave = sceneId === 'jialie_dungeon' ? 1 : 0;

    if (!isSilentRefresh) {
      globalEvents.emit('sceneChanged', { sceneId });
    }

    // 1. 同步场景几何碰撞箱、视口边界与主题配色
    if (this.mapManager) {
      this.mapManager.setZone(sceneId, sceneData.bounds, sceneData.obstacles || [], sceneData.sceneTheme);
    }

    // 2. 将主角定位到指定或默认出生点，并立即对齐摄像机
    if (this.player) {
      const pos = spawnPos || sceneData.defaultSpawn || { x: 0, y: 0 };
      this.player.x = pos.x;
      this.player.y = pos.y;
      this.player.vx = 0;
      this.player.vy = 0;
      if (!isSilentRefresh) {
        globalEvents.emit('cameraSnap', { x: pos.x, y: pos.y });
      }
    }

    // 3. 更新 HUD 标题、地区与任务目标
    if (this.stageTitleEl) this.stageTitleEl.innerText = sceneData.name;
    if (this.locationTagEl) this.locationTagEl.innerText = `📍 ${sceneData.name.split('·')[0].trim()}`;
    if (this.objectiveEl) {
      this.objectiveEl.innerText = this.storyManager.questObjective;
    }

    // 4. 实例化本场景状态化 NPC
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

    if (isSilentRefresh) return;

    // 切换场景自动存档（首次启动不覆盖旧自动档）
    this._autoSave();

    // 7. 入场自动过场演出 (Cutscene) —— 玩家踏入场景即自动播放，无需四处寻找触发点
    if (sceneData.onEnterCutscene && sceneData.onEnterCutscene.dialogues) {
      const cutscene = sceneData.onEnterCutscene;
      this.dialogueSystem.start(
        cutscene.dialogues,
        () => {
          this._handleCutsceneAction(cutscene.onCompleteAction, sceneData);
        },
        { isCutscene: true }
      );
      return;
    }

    // 兼容常规入场引导对白
    if (sceneData.initialDialogues) {
      this.dialogueSystem.start(
        sceneData.initialDialogues,
        () => {
          if (sceneData.triggerAlchemy && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
            this._startCaveAlchemy(sceneData);
          }
        },
        { isCutscene: true }
      );
    }
  }

  _handleCutsceneAction(action, sceneData) {
    if (!action) return;

    // 后山初遇药老并拜师过场演完 -> 推进剧情解锁瀑布溶洞
    if (action === 'meetYaoLaoInMountain' && this.storyManager.isPhase(StoryPhase.PHASE_2_POST_DIVORCE)) {
      this.storyManager.setPhase(
        StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        '已拜药老为师！请前往南侧瀑布进入【隐秘溶洞】控火炼制筑基灵液'
      );
      this._refreshCurrentScene();
      this._autoSave();
      return;
    }

    // 正堂退婚过场演完 -> 自动推进退婚落幕，纳兰与葛叶离场
    if (action === 'completeDivorce' && this.storyManager.isPhase(StoryPhase.PHASE_1_DIVORCE)) {
      if (this.inventorySystem && !this.inventorySystem.hasItem('divorce_scroll', 1)) {
        this.inventorySystem.addItem('divorce_scroll', 1);
      }
      this.storyManager.setPhase(
        StoryPhase.PHASE_2_POST_DIVORCE,
        '已当众休掉纳兰嫣然！带着屈辱走出正堂，前往【萧家后山幽谷】宣泄心绪'
      );
      this._refreshCurrentScene();
      this._autoSave();
      return;
    }

    // 米特尔拍卖场黑袍鉴宝过场演完 -> 自动发放300金币+2回春散，开放补给柜台与演武台
    if (action === 'completeAuctionTrade' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this.storyManager.addFlag('has_vip_card');
      this.storyManager.setPhase(
        StoryPhase.PHASE_5_MARKET_TRADED,
        '获 300 金币与米特尔贵宾卡(8折)！可在两侧柜台采购药材，再前往【萧家演武台】'
      );
      if (this.inventorySystem) {
        this.inventorySystem.addCoins(300);
        this.inventorySystem.addItem('potion_hp', 2);
        this.inventorySystem.addItem('soul_dew', 1);
        if (!this.inventorySystem.hasItem('mittel_vip_card', 1)) {
          this.inventorySystem.addItem('mittel_vip_card', 1);
        }
      }
      this._refreshCurrentScene();
      this._autoSave();
      return;
    }

    // 乌坦坊市首次进场传音完成
    if (action === 'markStreetIntro') {
      this.storyManager.addFlag('street_intro_done');
      return;
    }

    // 瀑布溶洞：药老亲自祭出骨灵冷火炼成第一炉筑基灵液 -> 直接沐浴突破，控火练习留给玩家后续自主体验
    if (action === 'yaoLaoRefinesLiquid' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this._onSceneEventCompleted(sceneData);
      return;
    }

    // 兼容旧动作：控火炼药小游戏
    if (action === 'startAlchemy' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this._startCaveAlchemy(sceneData);
    }
  }

  _startCaveAlchemy(sceneData) {
    this.alchemySystem.start(
      (result) => {
        if (result && result.quality === 'perfect') {
          if (!this.storyManager.hasFlag('perfect_alchemy') && this.player) {
            this.player.addBonusMaxSoul(10);
          }
          this.storyManager.addFlag('perfect_alchemy');
          if (this.inventorySystem) this.inventorySystem.addPotions(1);
        }
        this._onSceneEventCompleted(sceneData);
      },
      {
        soulPower: this.player ? this.player.maxSoul : 40,
        soulTier: this.player ? this.player.soulTier : '凡境初期'
      }
    );
  }

  _spawnEnemies(spawns) {
    for (const sp of spawns) {
      const enemy = (sp.type === 'jialienu' || sp.type === 'ruolin')
        ? new Boss(sp.x, sp.y, sp.type)
        : new Enemy(sp.x, sp.y, sp.type);
      this.enemies.push(enemy);
    }
  }

  update(dt, input) {
    // 安全区按 [G] 盘膝打坐吐纳（治愈经脉暗伤、回血回气、稳定增长斗气修为）
    if (input.isActionJustPressed('meditate') && this.player && !this.player.isDead && !this.isModalBusy()) {
      if (this.hasActiveHostiles()) {
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 24,
          text: '激战之中无法盘膝吐纳!',
          color: '#ff4757',
          size: 15
        });
      } else if (this.player.isMeditating) {
        this.player.stopMeditating();
      } else {
        this.player.startMeditating();
      }
    }

    let activeInteract = null;
    let bestDist = Infinity;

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

    if (activeInteract) {
      if (this.promptEl) {
        this.promptEl.classList.remove('hidden');
        if (this.promptTextEl) this.promptTextEl.innerText = activeInteract.text;
      }

      if (input.isActionJustPressed('interact')) {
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

      if (npc.id === 'auction_herb_pack') {
        const price = this.inventorySystem.getDiscountedPrice(60);
        if (this.inventorySystem.spendCoins(price)) {
          this.inventorySystem.addItem('herb_ziye', 2, false);
          this.inventorySystem.addItem('herb_xisui', 1, false);
          this.inventorySystem.addItem('wood_core_1', 1, false);
          this.storyManager.addFlag('bought_herbs');
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 42, text: `-${price}金币 → 紫叶兰草×2 洗髓花×1 木系魔核×1!`, color: '#2ed573', size: 16 });
          this._refreshCurrentScene();
        } else {
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: `金币不足 (需 ${price} 金币)`, color: '#ff4757', size: 16 });
        }
        return;
      }

      if (npc.id === 'auction_medicine_pack') {
        const price = this.inventorySystem.getDiscountedPrice(80);
        if (this.inventorySystem.spendCoins(price)) {
          this.inventorySystem.addItem('potion_hp', 2, false);
          this.inventorySystem.addItem('soul_dew', 1, false);
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: `-${price}金币 → 回春散×2 + 凝神露×1`, color: '#ffa502', size: 16 });
        } else {
          globalEvents.emit('spawnDamageText', { x: this.player.x, y: this.player.y - 24, text: `金币不足 (需 ${price} 金币)`, color: '#ff4757', size: 16 });
        }
        return;
      }

      const isMajorEvent =
        (npc.id === 'test_stone_prologue' && this.storyManager.isPhase(StoryPhase.PHASE_0_PROLOGUE)) ||
        (npc.id === 'test_stone_arena' && !this.storyManager.hasFlag('arena_verified'));

      if (npc.id === 'xuner_plaza' || npc.id === 'xuner_mountain') {
        this.storyManager.addFlag('talked_xuner');
      }
      if (npc.id === 'xiaomei_plaza') {
        this.storyManager.addFlag('talked_xiaomei');
      }
      if (npc.id === 'xiaoyu_exam') {
        this.storyManager.addFlag('talked_xiaoyu');
      }

      this.dialogueSystem.start(
        npc.dialogues,
        () => {
          // 1. 魔石碑测验完毕 -> 开启正堂退婚
          if (npc.id === 'test_stone_prologue' && this.storyManager.isPhase(StoryPhase.PHASE_0_PROLOGUE)) {
            this.storyManager.setPhase(StoryPhase.PHASE_1_DIVORCE, '测验完毕，云岚宗登门！请穿过北门进入【萧家迎客厅】');
            this._refreshCurrentScene();
            this._autoSave();
          }
          // 2. 演武台魔石碑验真 -> 震惊全族后正式开战刷出萧宁！
          if (npc.id === 'test_stone_arena' && this.storyManager.isPhase(StoryPhase.PHASE_5_MARKET_TRADED) && !this.storyManager.hasFlag('arena_verified')) {
            this.storyManager.addFlag('arena_verified');
            this.storyManager.setObjective('成人礼擂台战：1v1 正面击溃服用增气丹的萧宁！');
            npc.isQuestTarget = false;
            if (this.currentSceneData && this.currentSceneData.arenaBattleSpawns) {
              this._spawnEnemies(this.currentSceneData.arenaBattleSpawns);
              globalEvents.emit('triggerScreenShake', 10);
            }
          }
        },
        { isCutscene: isMajorEvent }
      );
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
      this.dialogueSystem.start(
        [
          {
            speaker: '神秘白光',
            avatar: '戒',
            avatarBg: '#3742fa',
            text: '【嗡——！就在你收起最后一株灵草的刹那，指间那枚母亲遗留的黑色古戒骤然滚烫，一道苍老而戏谑的笑声竟直接炸响在脑海深处！】“嘿嘿……小娃娃，这三年来你的斗气味道，倒是不错啊……”',
            shake: 8
          },
          {
            speaker: '萧炎',
            avatar: '炎',
            avatarBg: '#ff4757',
            text: '“谁？！谁在装神弄鬼？！”【你猛然环顾四周，林间空无一人，唯有指间古戒隐隐泛着森白微光！】'
          },
          {
            speaker: '神秘白光',
            avatar: '戒',
            avatarBg: '#3742fa',
            text: '“别大呼小叫了，外面耳目众多。若想知道你这三年斗气凭空消失的真相，便独自走进南侧瀑布后的【隐秘溶洞】吧……”'
          },
          {
            speaker: '萧炎',
            avatar: '炎',
            avatarBg: '#ff4757',
            text: '“三年斗气消失的真相……难道就在这枚戒指里？！好，我倒要看看你究竟是何方神圣！”'
          }
        ],
        null,
        { isCutscene: true }
      );
    } else {
      this.storyManager.setObjective(this.storyManager.getMountainTrialObjective());
    }
  }

  _refreshCurrentScene() {
    const currentPos = { x: this.player.x, y: this.player.y };
    this.loadScene(this.currentSceneId, currentPos, true);
  }

  _checkSceneEnemiesClear() {
    const mandatoryEnemies = this.enemies.filter((e) => !e.isOptional);
    if (mandatoryEnemies.length === 0) return;
    const allDead = mandatoryEnemies.every((e) => e.isDead);
    if (!allDead) return;

    const sceneData = this.currentSceneData;

    if (this.currentSceneId === 'jialie_dungeon' && this.dungeonWave === 1) {
      this.dungeonWave = 2;
      this.storyManager.setObjective('关底决战：用 [E]八极崩 击碎加列怒的蓝色霸体，斩杀一星斗师！');
      this.dialogueSystem.start(
        sceneData.bossIntroDialogues,
        () => {
          this._spawnEnemies(sceneData.bossSpawns || []);
          globalEvents.emit('triggerScreenShake', 12);
        },
        { isCutscene: true }
      );
      return;
    }

    if (this.currentSceneId === 'xiao_arena' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY)) {
      this.storyManager.setPhase(StoryPhase.PHASE_6_ARENA_VICTORY, '已正面击垮萧宁！加列家族正洗劫暗牢仓库，请南下围剿加列怒！');
      this._onSceneEventCompleted(sceneData);
      return;
    }

    if (this.currentSceneId === 'jialie_dungeon' && this.dungeonWave === 2) {
      this._onSceneEventCompleted(sceneData);
    }
    if (this.currentSceneId === 'canaan_exam' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_8_ACADEMY_GRADUATED)) {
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
        if (this.inventorySystem) {
          this.inventorySystem.addItem('foundation_liquid', 2, false);
        }
        // 药老首炼筑基灵液后不瞬间跳过全部修炼：先赋予基础破境至五段并赠 2 瓶筑基灵液，让玩家可亲自浸泡/打坐冲击七段并练功！
        if (!this.player.isRealmAtLeast('qi_5')) {
          this.player.setRealm('qi_5', true);
        }
        this.player.gainExp(80, '初次灵液淬体');
        this.storyManager.setPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS, '获【筑基灵液×2】并初窥吸掌与八极崩！可在纳戒[I]浸泡灵液、后山打坐[G]或练桩冲击七段，再赴乌坦坊市与米特尔拍卖场');
        this._refreshCurrentScene();
      }

      if (sceneData.id === 'xiao_arena') {
        if (this.inventorySystem) {
          this.inventorySystem.addItem('foundation_liquid', 1, false);
        }
        if (!this.player.isRealmAtLeast('qi_8')) {
          this.player.setRealm('qi_8', true);
        }
        this.player.gainExp(120, '演武大比感悟');
        this.storyManager.setPhase(StoryPhase.PHASE_6_ARENA_VICTORY, '击溃萧宁晋升八段并习得【吹火掌】！可先回后山打坐/浸泡灵液冲刺九段，再夜探【加列别院仓库】暗杀柳席！');
      }

      if (sceneData.id === 'jialie_dungeon') {
        if (this.inventorySystem && !this.inventorySystem.hasItem('qi_pill', 1)) {
          this.inventorySystem.addItem('qi_pill', 1, false);
        }
        if (!this.player.isRealmAtLeast('qi_9')) {
          this.player.setRealm('qi_9', true);
        }
        this.player.gainExp(260, '斩杀斗师感悟');
        this.storyManager.setPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED, '缴获四品奇丹【聚气散】！请在纳戒[I]或人物页[C]服用聚气散凝气成旋晋升【一星斗者】，再赴【迦南学院招生点】！');
        this._refreshCurrentScene();
      }

      if (sceneData.id === 'canaan_exam') {
        if (this.inventorySystem && !this.inventorySystem.hasItem('canaan_token', 1)) {
          this.inventorySystem.addItem('canaan_token', 1, false);
        }
        this.storyManager.setPhase(StoryPhase.PHASE_8_ACADEMY_GRADUATED, '第一章通关！获迦南录取玉牌与一年假期，背负玄重尺出城历练！');
        this._showStageClear();
      }

      this._autoSave();
    };

    if (sceneData.onCompleteDialogues) {
      this.dialogueSystem.start(sceneData.onCompleteDialogues, finalize, { isCutscene: true });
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
