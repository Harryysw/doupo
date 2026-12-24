import { SceneRegistry } from '../data/scenes/index.js';
import { StoryPhase } from '../core/StoryManager.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { Prop } from '../entities/Prop.js';
import { globalEvents } from '../core/EventBus.js';

/**
 * 场景按需加载与探索调度引擎 (SceneManager)
 * 驱动层级地图流转、入场自动过场演出(Cutscene)、互动选项回调、功法抉择与境界成长闭环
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
    this._needsSceneRefreshAfterDialogue = false;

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
    if (newRealmId === 'douzhe_1') {
      this.storyManager.addFlag('douzhe_breakthrough_done');
      if (!this.storyManager.hasFlag('fenjue_chosen')) {
        // 原著核心名场面：晋升一星斗者后，药老摆出功法供萧炎抉择《焚诀》
        this._startFenJueChoiceCutscene();
      } else if (this.storyManager.isPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED)) {
        this.storyManager.setObjective('已凝聚气旋晋升【一星斗者】！前往【迦南学院招生点】接受若琳导师破水幕考校');
      }
      this._autoSave();
    } else if (newRealmId === 'qi_7' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this.storyManager.setObjective('已破境【斗之气：七段】！前往乌坦坊市淘黑铁片悟【吸掌】，并赴米特尔拍卖场寄拍灵液');
      this._autoSave();
    } else if (newRealmId === 'qi_9' && this.storyManager.isPhase(StoryPhase.PHASE_6_ARENA_VICTORY)) {
      this.storyManager.setObjective('已破境【斗之气：九段】！前往【瀑布隐秘溶洞】请药老亲炼四品【聚气散】，冲击一星斗者！');
      this._autoSave();
    }
  }

  _grantFenJueAndRuler() {
    if (!this.player) return;
    this.storyManager.addFlag('fenjue_chosen');
    this.player.setGongfa('fenjue');
    this.player.grantHeavyRuler();
    // 药老传授《八极崩》：进入独立【灵台参悟】亲手引气行功领悟（若暂缓则存入纳戒卷轴）
    if (!this.player.isSkillUnlocked('e')) {
      globalEvents.emit('startCultivation', {
        skillId: 'e',
        mode: 'learn',
        onComplete: ({ bonusMastery }) => {
          this.player.unlockSkill('e');
          if (typeof this.player.recordSkillUse === 'function') {
            for (let k = 0; k < Math.max(1, Math.round((bonusMastery || 5) / 5)); k++) {
              this.player.recordSkillUse('e');
            }
          }
        },
        onCancel: () => {
          if (this.inventorySystem && !this.inventorySystem.hasItem('scroll_e', 1)) {
            this.inventorySystem.addItem('scroll_e', 1, false);
          }
        }
      });
    }
    this.player.addBond('yaolao', 20);

    if (this.inventorySystem) {
      if (!this.inventorySystem.hasItem('heavy_ruler', 1)) {
        this.inventorySystem.addItem('heavy_ruler', 1, false);
      }
      // 赠予炼制凝血散的基础药材，方便玩家即刻体验斗气凡火控火炼药
      if (!this.inventorySystem.hasItem('herb_ziye', 1)) {
        this.inventorySystem.addItem('herb_ziye', 2, false);
      }
      if (!this.inventorySystem.hasItem('herb_xisui', 1)) {
        this.inventorySystem.addItem('herb_xisui', 2, false);
      }
    }

    if (this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED)) {
      this.storyManager.setObjective('已转修《焚诀》并获赠【玄重尺】与【八极崩】！前往【迦南学院招生点】接受若琳导师考校');
    } else {
      this.storyManager.setObjective('已觉醒【斗气凡火】！打开炼药炉 [L] 亲手炼制【凝血散】交予乌坦坊市萧家药铺，再夜袭加列别院斩柳席！');
    }

    globalEvents.emit('spawnDamageText', {
      x: this.player.x,
      y: this.player.y - 34,
      text: '习得《焚诀》· 获赠【玄重尺】· 解锁【[E]八极崩】· 觉醒【斗气凡火】!',
      color: '#ffa502',
      size: 17
    });
    this._refreshCurrentScene();
    this._autoSave();
  }

  _startFenJueChoiceCutscene() {
    if (!this.dialogueSystem) {
      this._grantFenJueAndRuler();
      return;
    }

    const fenJueDialogues = [
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        shake: 10,
        text: '【嗡——！丹田之内雾气尽数坍缩，化作一枚滴溜溜旋转的淡青晶体气旋！】“凝气成旋……我终于踏入【一星斗者】了！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“好小子，总算真正迈进修炼门槛！踏入斗者便须转修主功法——为师这里有两门选择：其一是现成的地阶低级火属性功法，按部就班可助你稳步冲击斗王；其二，是一门看似仅【黄阶低级】、却诡异无比的《焚诀》……”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“《焚诀》初期威力远不如地阶功法，但每吞噬一种天地异火，便能进化一次品阶，直至超越天阶！不过吞噬异火九死一生——炎儿，你选哪一条路？”',
        choices: [
          {
            label: '稳妥起见，先选地阶低级功法（试探）',
            tag: '地阶低级',
            repeatPrompt: true,
            nextDialogues: [
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: '【药老捋须摇头轻笑】“地阶功法虽稳，可你别忘了三年后云岚宗山巅站着的是何等庞然大物……以寻常路径按部就班，三年之约你拿什么去赢？再好好想想吧，小家伙！”'
              }
            ]
          },
          {
            label: '我选《焚诀》！纵然九死一生，也要搏一个直冲天阶的未来！',
            tag: '原著正统 · 可吞异火进化',
            action: 'chooseFenJue',
            nextDialogues: [
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                shake: 8,
                text: '【白袍虚影大笑抚掌，目光满是欣慰】“哈哈哈哈！不愧是我药尘的弟子！既已转修《焚诀》，体内斗气凡火便已初成，从今日起你可以亲自打开【炼药炉 [L]】控火炼制【凝血散】了！”'
              },
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: '“再赠你两样护身重宝——这柄由焰陨玄铁铸就的【玄重尺】（按 [X] 切换背负淬体/持握重斩），以及玄阶高级近战杀招【[E] 八极崩】！先去炼制【凝血散】帮萧家坊市反击加列家，再趁夜除掉柳席！”'
              }
            ]
          }
        ]
      }
    ];

    // 若当前已有对话在播，延后一帧避免覆盖
    if (this.dialogueSystem.isActive) {
      setTimeout(() => {
        if (!this.storyManager.hasFlag('fenjue_chosen')) {
          this.dialogueSystem.start(fenJueDialogues, null, { isCutscene: true });
        }
      }, 200);
    } else {
      this.dialogueSystem.start(fenJueDialogues, null, { isCutscene: true });
    }
  }

  _handleDialogueChoice(action) {
    if (!action || !this.player) return;

    if (action === 'moodCalm' || action === 'moodSharp') {
      if (!this.storyManager.hasFlag('xiaomei_prologue_done')) {
        this.storyManager.addFlag('xiaomei_prologue_done');
        this.storyManager.addFlag(action === 'moodCalm' ? 'xiaomei_choice_calm' : 'xiaomei_choice_sharp');
        if (action === 'moodCalm') {
          this.player.addBond('yaolao', 5);
          globalEvents.emit('spawnDamageText', {
            x: this.player.x,
            y: this.player.y - 26,
            text: '心境沉稳 · 药老好感 +5',
            color: '#70a1ff',
            size: 15
          });
        } else {
          this.player.gainExp(25, '雪耻战意');
        }
        this._needsSceneRefreshAfterDialogue = true;
      }
    } else if (action === 'borrowIou' || action === 'borrowPromise') {
      if (!this.storyManager.hasFlag('borrowed_from_xuner')) {
        this.storyManager.addFlag('borrowed_from_xuner');
        this.storyManager.addFlag(action === 'borrowPromise' ? 'xuner_borrow_promise' : 'xuner_borrow_iou');
        if (this.inventorySystem) {
          this.inventorySystem.addCoins(100);
        }
        const bondDelta = action === 'borrowPromise' ? 15 : 8;
        this.player.addBond('xuner', bondDelta);
        this.storyManager.setObjective(
          '已向薰儿借得 100 金币！前往【乌坦城坊市·百草药材铺】买齐紫叶兰草、洗髓花、一阶木系魔核'
        );
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 28,
          text: `向薰儿借得 +100 金币 · 薰儿羁绊 +${bondDelta}`,
          color: '#2ed573',
          size: 16
        });
        this._needsSceneRefreshAfterDialogue = true;
      }
    } else if (action === 'chooseFenJue') {
      this._grantFenJueAndRuler();
    } else if (action === 'xiaoyuBathPolite' || action === 'xiaoyuBathPraise' || action === 'xiaoyuBathBottle') {
      if (!this.storyManager.hasFlag('xiaoyu_bath_done')) {
        this.storyManager.addFlag('xiaoyu_bath_done');
        const map = {
          xiaoyuBathPolite: { flag: 'xiaoyu_bath_polite', bond: 10, label: '沉稳守礼 · 萧玉羁绊 +10', color: '#fab1a0' },
          xiaoyuBathPraise: { flag: 'xiaoyu_bath_praise', bond: 18, label: '大胆撩拨 · 萧玉羁绊 +18', color: '#ff6b81' },
          xiaoyuBathBottle: { flag: 'xiaoyu_bath_bottle', bond: 14, label: '遗落瓷瓶 · 萧玉羁绊 +14', color: '#ffa502' }
        };
        const cfg = map[action];
        this.storyManager.addFlag(cfg.flag);
        this.player.addBond('xiaoyu', cfg.bond);
        globalEvents.emit('spawnEffect', {
          type: 'blast',
          x: this.player.x,
          y: this.player.y,
          radius: 75,
          color: '#fab1a0'
        });
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 28,
          text: cfg.label,
          color: cfg.color,
          size: 16
        });
        this._needsSceneRefreshAfterDialogue = true;
      }
    } else if (action === 'xiaoyuApologize' || action === 'xiaoyuTease') {
      if (!this.storyManager.hasFlag('xiaoyu_gift_received')) {
        const isTease = action === 'xiaoyuTease';
        const bondDelta = isTease ? 18 : 10;
        this.storyManager.addFlag('xiaoyu_gift_received');
        this.player.addBond('xiaoyu', bondDelta);
        this.player.bonusMaxHp = (this.player.bonusMaxHp || 0) + 15;
        this.player.maxHp += 15;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 15);
        globalEvents.emit('playerHpChanged', { hp: this.player.hp, maxHp: this.player.maxHp });
        this.player.addBonusMaxSoul(10);
        if (this.inventorySystem) this.inventorySystem.addPotions(1);
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 30,
          text: `获赠【萧玉紫纹香囊】(气血+15/灵魂+10) + 回春散×1 · 羁绊+${bondDelta}`,
          color: isTease ? '#ff6b81' : '#fab1a0',
          size: 15
        });
        this._needsSceneRefreshAfterDialogue = true;
      }
    } else if (action === 'startXiaoNingDuel') {
      this._pendingXiaoNingDuel = true;
    } else if (action === 'waitXiaoNingDuel') {
      this._pendingXiaoNingDuel = false;
    } else if (action === 'startRuolinExam') {
      this._pendingRuolinExam = true;
    } else if (action === 'waitRuolinExam') {
      this._pendingRuolinExam = false;
    this._pendingXiaoNingDuel = false;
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
    globalEvents.on('dialogueChoiceSelected', ({ action }) => {
      this._handleDialogueChoice(action);
    });

    globalEvents.on('enemyDied', (enemy) => {
      if (enemy && enemy.type !== 'dummy' && this.player) {
        const expMap = { xiaoning: 150, liuxi: 160, ruolin: 150 };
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
        if (descEl) descEl.innerText = `你在生死搏杀中重伤倒地，药老燃动一丝灵魂力强行护脉突围（疗伤耗费 ${loss} 金币，附带【经脉暗伤】攻-10%，打坐吐纳或服回春散/凝血散可愈，且本场强敌血量重置）。`;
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
    this._pendingRuolinExam = false;
    if (this.storyManager && typeof this.storyManager.markSceneVisited === 'function') {
      this.storyManager.markSceneVisited(sceneId);
    }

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

    this._autoSave();

    // 7. 入场自动过场演出 (Cutscene)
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

    if (action === 'meetYaoLaoInMountain' && this.storyManager.isPhase(StoryPhase.PHASE_2_POST_DIVORCE)) {
      this.storyManager.setPhase(
        StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        '已拜药老为师！先找后山【萧薰儿】借 100 金币，再赴【乌坦城坊市·百草药材铺】买齐三味筑基灵材'
      );
      this._refreshCurrentScene();
      this._autoSave();
      return;
    }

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

    if (action === 'completeAuctionTrade' && this.storyManager.isPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this.storyManager.addFlag('has_vip_card');
      this.player.addBond('yafei', 15);
      this.storyManager.setPhase(
        StoryPhase.PHASE_5_MARKET_TRADED,
        '拍卖大赚 300 金币并获米特尔贵宾卡(8折)！采购药材并确保领悟【吸掌/吹火掌】后，前往【萧家演武台】'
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

    if (action === 'markStreetIntro') {
      this.storyManager.addFlag('street_intro_done');
      this._autoSave();
      return;
    }

    if (action === 'markPlazaIntro') {
      this.storyManager.addFlag('plaza_intro_done');
      this._autoSave();
      return;
    }

    if (action === 'markArenaIntro') {
      this.storyManager.addFlag('arena_intro_done');
      this._autoSave();
      return;
    }

    if (action === 'markDungeonIntro') {
      this.storyManager.addFlag('dungeon_intro_done');
      this._autoSave();
      return;
    }

    if (action === 'markCanaanIntro') {
      this.storyManager.addFlag('canaan_intro_done');
      this._autoSave();
      return;
    }

    if (action === 'yaoLaoRefinesLiquid' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS)) {
      this._onSceneEventCompleted(sceneData);
      return;
    }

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
    // 安全区按 [G] 盘膝打坐吐纳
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

    // 按 [X] 切换玄重尺形态（背负淬体 ↔ 持握重斩）
    if (input.isActionJustPressed('toggleRuler') && this.player && !this.player.isDead && !this.isModalBusy()) {
      this.player.toggleHeavyRulerMode();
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

      // 0. 乌坦坊市·百草药材铺：购买第一副【筑基灵液】三味灵材（80 金币），后续支持补购炼药草药
      if (npc.id === 'herb_merchant_street') {
        const alreadyBought = this.storyManager.hasFlag('bought_liquid_herbs');
        if (!alreadyBought) {
          if (!this.inventorySystem.spendCoins(80)) {
            this.dialogueSystem.start([
              {
                speaker: '百草药材铺掌柜',
                avatar: '药',
                avatarBg: '#16a085',
                text: '“客官，紫叶兰草、洗髓花再加一枚一阶木系魔核，三味齐配诚惠 80 金币，少一文钱可拿不走呀。”'
              },
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: '“炎儿，手头金币不够的话，先回【萧家后山】找萧薰儿借 100 金币（或砸开路边木箱凑齐）再来采购吧！”'
              }
            ]);
            return;
          }
          this.storyManager.addFlag('bought_liquid_herbs');
          this.inventorySystem.addItem('herb_ziye', 1, false);
          this.inventorySystem.addItem('herb_xisui', 1, false);
          this.inventorySystem.addItem('wood_core_1', 1, false);
          this.storyManager.setObjective(
            '已买齐三味筑基灵材！返回【萧家后山·瀑布隐秘溶洞】请药老开炉炼制【筑基灵液】'
          );
          const ironHint = this.storyManager.hasFlag('bought_iron_plate')
            ? '眼下药材与黑铁片俱全，快回萧家后山【瀑布隐秘溶洞】，为师亲手开炉为你炼制第一炉【筑基灵液】！'
            : '兜里若还剩 20 金币，不妨顺手把西侧地摊那块【神秘黑铁片】淘下来，再回萧家后山【瀑布隐秘溶洞】，由为师开炉炼制【筑基灵液】！';
          this.dialogueSystem.start(
            [
              {
                speaker: '百草药材铺掌柜',
                avatar: '药',
                avatarBg: '#16a085',
                text: '“好嘞，收您 80 金币！这紫叶兰草、洗髓花与一阶木系魔核都是今早刚进的新鲜货，客官拿好！”'
              },
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: `“成色不错，三味主辅药材与魔核都齐活了！${ironHint}”`
              },
              {
                speaker: '系统提示',
                avatar: '★',
                avatarBg: '#16a085',
                text: '【灵材备齐】获得【紫叶兰草×1、洗髓花×1、一阶木系魔核×1】！请返回【瀑布隐秘溶洞】炼制【筑基灵液】！'
              }
            ],
            () => {
              this._refreshCurrentScene();
              this._autoSave();
            },
            { isCutscene: true }
          );
          return;
        }
        // 已买过首副筑基灵材后，提供常规草药补给（40 金币 = 紫叶兰草×1 + 洗髓花×1）
        if (!this.inventorySystem.spendCoins(40)) {
          this.dialogueSystem.start([
            {
              speaker: '百草药材铺掌柜',
              avatar: '药',
              avatarBg: '#16a085',
              text: '“紫叶兰草配洗髓花一份 40 金币，客官备齐金币随时来取！”'
            }
          ]);
          return;
        }
        this.inventorySystem.addItem('herb_ziye', 1, false);
        this.inventorySystem.addItem('herb_xisui', 1, false);
        globalEvents.emit('spawnDamageText', {
          x: this.player.x,
          y: this.player.y - 26,
          text: '-40🪙 购得【紫叶兰草×1 + 洗髓花×1】',
          color: '#1abc9c',
          size: 15
        });
        this._autoSave();
        return;
      }

      // 1. 乌坦坊市地摊：20 金币淘【神秘黑铁片】进入【灵台参悟】领悟【吸掌】，并获【吹火掌】卷轴
      if (npc.id === 'stall_iron_plate') {
        if (this.storyManager.hasFlag('bought_iron_plate')) {
          this.dialogueSystem.start([
            {
              speaker: '地摊老汉',
              avatar: '摊',
              avatarBg: '#7f8c8d',
              text: '“小伙子，那块生锈黑铁片你都买走喽，老汉这里只剩些寻常破烂啦！”'
            }
          ]);
          return;
        }
        if (!this.inventorySystem.spendCoins(20)) {
          globalEvents.emit('spawnDamageText', {
            x: this.player.x,
            y: this.player.y - 26,
            text: '金币不足（需要 20 金币淘下神秘黑铁片）',
            color: '#ff4757',
            size: 15
          });
          return;
        }
        this.storyManager.addFlag('bought_iron_plate');
        this.inventorySystem.addItem('iron_plate_q', 1, false);
        if (!this.inventorySystem.hasItem('scroll_r', 1) && !this.player.isSkillUnlocked('r')) {
          this.inventorySystem.addItem('scroll_r', 1, false);
        }
        this.dialogueSystem.start(
          [
            {
              speaker: '药老',
              avatar: '药',
              avatarBg: '#3742fa',
              shake: 6,
              text: '【戒指中传来压抑不住的惊喜传音】“嘿嘿，赚大发了！抹去铁锈再看——这黑铁片内里竟藏着一卷【玄阶低级斗技 · 吸掌】！”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '“20 金币捡漏一部玄阶低级斗技？！难怪老师方才让我务必买下它！”'
            },
            {
              speaker: '药老',
              avatar: '药',
              avatarBg: '#3742fa',
              text: '“斗技须亲手引气行功方能融会贯通！眼下先随为师入【灵台参悟】领悟【吸掌】，相生相克的【吹火掌】卷轴我也一并放入你纳戒 [I]，参悟后随时可研习组成【吸吐对冲】！”'
            }
          ],
          () => {
            this._refreshCurrentScene();
            this._autoSave();
            if (!this.player.isSkillUnlocked('q')) {
              globalEvents.emit('startCultivation', {
                skillId: 'q',
                mode: 'learn',
                onComplete: ({ bonusMastery }) => {
                  this.player.unlockSkill('q');
                  if (this.inventorySystem) this.inventorySystem.removeItem('iron_plate_q', 1);
                  if (typeof this.player.recordSkillUse === 'function') {
                    for (let k = 0; k < Math.max(1, Math.round((bonusMastery || 5) / 5)); k++) {
                      this.player.recordSkillUse('q');
                    }
                  }
                  this._autoSave();
                }
              });
            }
          },
          { isCutscene: true }
        );
        return;
      }

      // 2. 萧家坊市药铺管事：交付【凝血散】引爆乌坦商战，彻底击垮加列药坊
      if (npc.id === 'xiao_shop_manager') {
        if (this.storyManager.hasFlag('ningxue_delivered')) {
          this.dialogueSystem.start([
            {
              speaker: '萧家药铺管事',
              avatar: '管',
              avatarBg: '#27ae60',
              text: '“三少爷，咱们的【凝血散】如今在乌坦城卖脱销了！加列家的回春散彻底无人问津，听说加列毕气得把别院茶盏全摔碎了！”'
            }
          ]);
          return;
        }
        if (this.inventorySystem.hasItem('blood_clot_powder', 1)) {
          this.inventorySystem.removeItem('blood_clot_powder', 1);
          this.storyManager.addFlag('ningxue_delivered');
          this.inventorySystem.addCoins(120);
          this.dialogueSystem.start(
            [
              {
                speaker: '萧家药铺管事',
                avatar: '管',
                avatarBg: '#27ae60',
                shake: 6,
                text: '【捧起瓷瓶闻了闻浓郁药香，激动得双手直颤】“这、这【凝血散】的止血疗伤药效竟比加列家的回春散强出一倍有余，成本还更低！黑袍大师果然神通广大！”'
              },
              {
                speaker: '萧炎(黑袍压低嗓音)',
                avatar: '炎',
                avatarBg: '#ff4757',
                text: '“即刻降价三成铺满萧家所有坊市柜台。三日之内，我要让加列家的药坊门可罗雀。”'
              },
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: '“干得漂亮！商路一断，加列毕与那柳席狗急跳墙必然另有阴谋——趁今夜夜深，前往【加列别院仓库】彻底解决柳席吧！”'
              },
              {
                speaker: '系统提示',
                avatar: '★',
                avatarBg: '#ffa502',
                text: '【乌坦商战大捷】交付【凝血散】获分成 +120 金币，萧家坊市起死回生！街巷风评彻底逆转！'
              }
            ],
            () => {
              this.storyManager.setObjective('萧家凝血散已击垮加列药坊！趁夜潜入【加列别院仓库】1v1 暗杀一品炼药师柳席！');
              this._refreshCurrentScene();
              this._autoSave();
            },
            { isCutscene: true }
          );
          return;
        }
        // 尚未炼制凝血散时的提示
        this.dialogueSystem.start([
          {
            speaker: '萧家药铺管事',
            avatar: '管',
            avatarBg: '#27ae60',
            text: this.player.isRealmAtLeast('douzhe_1')
              ? '“三少爷，加列家靠柳席的回春散抢光了咱们的客源！您若已能亲自控火，请按 [L] 打开炼药炉用【紫叶兰草×1 + 洗髓花×1】炼出一份【凝血散】交给我，必能一举反杀加列药坊！”'
              : '“唉，加列家仗着一品炼药师柳席的回春散压价倾销，咱们萧家坊市快撑不住了……若咱们萧家也能炼出更强疗伤药粉就好了。”'
          }
        ]);
        return;
      }

      // 3. 瀑布溶洞药老：斗之气九段时亲炼四品【聚气散】，替代原非原著“缴获聚气散”
      if (npc.id === 'yaolao_cave' && this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) && !this.player.isRealmAtLeast('douzhe_1')) {
        if (this.inventorySystem.hasItem('qi_pill', 1)) {
          this.dialogueSystem.start([
            {
              speaker: '药老',
              avatar: '药',
              avatarBg: '#3742fa',
              text: '“四品【聚气散】已在你纳戒之中！快按 [I] 打开纳戒（或 [C] 人物页）服下它，凝气成旋踏入【一星斗者】！”'
            }
          ]);
          return;
        }
        if (this.player.isRealmAtLeast('qi_9')) {
          this.storyManager.addFlag('qi_pill_refined');
          this.inventorySystem.addItem('qi_pill', 1, false);
          this.dialogueSystem.start(
            [
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                shake: 10,
                text: '【森白骨灵冷火再度席卷药鼎，药香瞬间弥漫整座溶洞，一枚通体翠绿圆润的丹药破鼎而出！】“好徒儿，你既已臻至斗之气九段巅峰，这枚为师亲手炼制的四品奇丹【聚气散】便归你了！”'
              },
              {
                speaker: '萧炎',
                avatar: '炎',
                avatarBg: '#ff4757',
                text: '【双手接过温热的四品聚气散，眼眶微热】“四品丹药……多谢老师！”'
              },
              {
                speaker: '药老',
                avatar: '药',
                avatarBg: '#3742fa',
                text: '“服下它即可百分百凝气成旋晋升【一星斗者】！打开纳戒 [I] 或人物页 [C] 服用破境，随后为师便让你挑选真正的主修功法！”'
              }
            ],
            () => {
              this.storyManager.setObjective('药老已亲炼四品【聚气散】！打开纳戒 [I] 或人物页 [C] 服用破境晋升【一星斗者】！');
              this._refreshCurrentScene();
              this._autoSave();
            },
            { isCutscene: true }
          );
          return;
        } else {
          this.dialogueSystem.start([
            {
              speaker: '药老',
              avatar: '药',
              avatarBg: '#3742fa',
              text: '“炎儿，炼制四品【聚气散】的药材为师早已备妥，但你如今尚未达到【斗之气：九段】。就在这清静溶洞按 [G] 盘膝吐纳（或服一瓶筑基灵液），待突破九段再来找我开炉！”'
            }
          ]);
          return;
        }
      }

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
        (npc.id === 'test_stone_arena' && !this.storyManager.hasFlag('arena_verified')) ||
        (npc.id === 'xiaoyu_bathhouse_door' && !this.storyManager.hasFlag('xiaoyu_bath_done')) ||
        npc.id === 'liuxi_stealth_target' ||
        npc.id === 'ruolin_npc' || (npc.id === 'xiaoning_npc' && this.storyManager.hasFlag('arena_verified'));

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
          if (npc.id === 'test_stone_prologue' && this.storyManager.isPhase(StoryPhase.PHASE_0_PROLOGUE)) {
            this.storyManager.setPhase(StoryPhase.PHASE_1_DIVORCE, '测验完毕，云岚宗登门！请穿过北门进入【萧家迎客厅】');
            this._refreshCurrentScene();
            this._autoSave();
          }
          if (npc.id === 'test_stone_arena' && this.storyManager.isPhase(StoryPhase.PHASE_5_MARKET_TRADED) && !this.storyManager.hasFlag('arena_verified')) {
            this.storyManager.addFlag('arena_verified');
            this.storyManager.setObjective('萧宁已当众向你下战书！调息后走上擂台找【萧宁】对话应战 (按 [F] 交互)');
            this._refreshCurrentScene();
            this._autoSave();
          }

          if (npc.id === 'xiaoning_npc' && this._pendingXiaoNingDuel && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY)) {
            this._pendingXiaoNingDuel = false;
            const xnIdx = this.npcs.findIndex((n) => n.id === 'xiaoning_npc');
            if (xnIdx !== -1) this.npcs.splice(xnIdx, 1);
            if (this.player) {
              this.player.x = 0;
              this.player.y = 110;
              this.player.facingAngle = -Math.PI / 2;
            }
            this.storyManager.setObjective('成人礼切磋战：1v1 击败斗之力八段的萧宁（压低血量后留意他暗中使诈！）');
            if (this.currentSceneData && this.currentSceneData.arenaBattleSpawns) {
              this._spawnEnemies(this.currentSceneData.arenaBattleSpawns);
              globalEvents.emit('triggerScreenShake', 12);
              globalEvents.emit('triggerSlowMo', { duration: 0.22, scale: 0.35 });
              globalEvents.emit('showDuelBanner', {
                subtitle: '成人礼 · 青年切磋',
                leftTitle: '斗之力七段 · 萧炎',
                rightTitle: '斗之力八段 · 萧宁',
                hint: '萧宁开局凭八段修为硬拼，血量压低后小心他暗吞丹药狂暴！',
                accentColor: '#ffa502'
              });
            }
          }

          if (npc.id === 'liuxi_stealth_target' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED)) {
            const lxIdx = this.npcs.findIndex((n) => n.id === 'liuxi_stealth_target');
            if (lxIdx !== -1) this.npcs.splice(lxIdx, 1);
            this._spawnEnemies([{ type: 'liuxi', x: 0, y: 20 }]);
            const liuxiEnemy = this.enemies.find((e) => e.type === 'liuxi' && !e.isDead);
            if (liuxiEnemy && this.player) {
              liuxiEnemy.ambushTriggered = true;
              const mult = this.player.getEffectiveAttackMult();
              const ambushDmg = Math.round(78 * mult);
              if (typeof liuxiEnemy.addDarkForceMark === 'function') {
                liuxiEnemy.addDarkForceMark(2);
              }
              liuxiEnemy.takeDamage(ambushDmg, true, '#ff4757', 35, true);
              liuxiEnemy.stunTimer = Math.max(liuxiEnemy.stunTimer, 0.85);
              globalEvents.emit('spawnEffect', {
                type: 'blast',
                x: liuxiEnemy.x,
                y: liuxiEnemy.y,
                radius: 95,
                color: '#ff4757'
              });
              globalEvents.emit('spawnDamageText', {
                x: liuxiEnemy.x,
                y: liuxiEnemy.y - 44,
                text: `暗夜先手背刺!! ×2.0 (-${ambushDmg})`,
                color: '#ff4757',
                size: 19
              });
            }
            globalEvents.emit('triggerScreenShake', 14);
            globalEvents.emit('triggerSlowMo', { duration: 0.24, scale: 0.28 });
            globalEvents.emit('showDuelBanner', {
              subtitle: '暗夜刺杀 · 斩草除根',
              leftTitle: '黑袍萧炎',
              rightTitle: '一品炼药师 · 柳席',
              hint: '先手背刺已重创柳席！[R] 吹火掌可引燃他铺设的紫色毒雾！',
              accentColor: '#ff4757'
            });
          }

          if (npc.id === 'ruolin_npc' && this._pendingRuolinExam && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_8_ACADEMY_GRADUATED)) {
            this._pendingRuolinExam = false;
            const rlIdx = this.npcs.findIndex((n) => n.id === 'ruolin_npc');
            if (rlIdx !== -1) this.npcs.splice(rlIdx, 1);
            if (this.player) {
              this.player.x = 0;
              this.player.y = 120;
              this.player.facingAngle = -Math.PI / 2;
            }
            this._spawnEnemies([{ type: 'ruolin', x: 0, y: -130 }]);
            globalEvents.emit('spawnEffect', {
              type: 'blast',
              x: 0,
              y: -130,
              radius: 120,
              color: '#00a8ff'
            });
            globalEvents.emit('triggerScreenShake', 12);
            globalEvents.emit('triggerSlowMo', { duration: 0.24, scale: 0.32 });
            globalEvents.emit('showDuelBanner', {
              subtitle: '迦南学院 · 破水幕考校',
              leftTitle: '一星斗者 · 萧炎',
              rightTitle: '五星大斗师 · 若琳',
              hint: '长按左键重斩、引爆暗劲，或右键弹反追踪水球直破水幕！',
              accentColor: '#00a8ff'
            });
          }

          if (npc.id === 'xiaoyu_plaza' && !this.storyManager.hasFlag('xiaoyu_plaza_talked')) {
            this.storyManager.addFlag('xiaoyu_plaza_talked');
            this._needsSceneRefreshAfterDialogue = true;
          }

          if (this._needsSceneRefreshAfterDialogue) {
            this._needsSceneRefreshAfterDialogue = false;
            this._refreshCurrentScene();
            this._autoSave();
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
          this.worldMap.open('🚪 你已抵达场景出口，请点击乌坦城已解锁据点启程前往：', true);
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

    if (this.currentSceneId === 'xiao_arena' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY)) {
      this._onSceneEventCompleted(sceneData);
      return;
    }

    // 严格遵循原著：加列别院 1v1 暗杀柳席后，直接触发加列毕合围 → 古族斗皇凌影现身震慑收尾（不再强塞非原著加列怒二波）
    if (this.currentSceneId === 'jialie_dungeon' && !this.storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED)) {
      this._onSceneEventCompleted(sceneData);
      return;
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
          if (this.inventorySystem.hasItem('herb_ziye', 1)) this.inventorySystem.removeItem('herb_ziye', 1);
          if (this.inventorySystem.hasItem('herb_xisui', 1)) this.inventorySystem.removeItem('herb_xisui', 1);
          if (this.inventorySystem.hasItem('wood_core_1', 1)) this.inventorySystem.removeItem('wood_core_1', 1);
          this.inventorySystem.addItem('foundation_liquid', 2, false);
        }
        if (!this.player.isRealmAtLeast('qi_5')) {
          this.player.setRealm('qi_5', true);
        }
        this.player.gainExp(80, '初次灵液淬体');
        this.storyManager.setPhase(
          StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
          '获药老亲炼【筑基灵液×2】！可先浸泡/打坐冲击七段，再赴乌坦坊市地摊淘【神秘黑铁片】并去米特尔拍卖场寄拍！'
        );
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
        this.storyManager.setPhase(
          StoryPhase.PHASE_6_ARENA_VICTORY,
          '演武大比震动全族！回瀑布溶洞苦修冲刺九段、请药老亲炼【聚气散】突破斗者并择定《焚诀》，再炼【凝血散】夜袭加列别院！'
        );
        this._refreshCurrentScene();
      }

      if (sceneData.id === 'jialie_dungeon') {
        this.storyManager.setPhase(
          StoryPhase.PHASE_7_DUNGEON_CLEARED,
          this.player.isRealmAtLeast('douzhe_1')
            ? '柳席伏诛、古族斗皇凌影震慑加列毕！前往【迦南学院招生点】接受若琳导师破水幕考校！'
            : '柳席伏诛、加列家溃败！快回【瀑布隐秘溶洞】请药老亲炼【聚气散】突破一星斗者，再赴【迦南学院招生点】！'
        );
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
