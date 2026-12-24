import { globalEvents } from './EventBus.js';

/**
 * 剧情阶段与世界状态机 (Story & World State Machine)
 * 管理全场景 NPC 动态演进、任务进度追踪、木箱/药草持久化与剧情流转
 */
export const StoryPhase = {
  PHASE_0_PROLOGUE: 0,        // 开局：魔石碑前测验，族人讥讽，萧媚冷落
  PHASE_1_DIVORCE: 1,         // 正堂：纳兰退婚大戏，血书休书
  PHASE_2_POST_DIVORCE: 2,    // 退婚落幕：纳兰离去，独自前往后山宣泄并初遇药老拜师
  PHASE_3_MOUNTAIN_TRAINED: 3,// 后山已拜师：借钱、赴乌坦坊市买齐三味药材，再回溶洞炼制筑基灵液
  PHASE_4_ALCHEMY_SUCCESS: 4, // 溶洞：筑基灵液出炉，突破斗之气五~七段，米特尔拍卖行开启
  PHASE_5_MARKET_TRADED: 5,   // 坊市：与雅妃交易完成，演武场开启
  PHASE_6_ARENA_VICTORY: 6,   // 演武：验真并击败萧宁，突破九段，暗牢开启
  PHASE_7_DUNGEON_CLEARED: 7, // 加列别院已破：暗夜斩柳席与斗皇凌影震慑加列毕，晋升一星斗者，开启迦南学院招生
  PHASE_8_ACADEMY_GRADUATED: 8 // 第一章终局：通过迦南学院考核切磋，获一年假期出城前往魔兽山脉
};

export class StoryManager {
  constructor() {
    this.phase = StoryPhase.PHASE_0_PROLOGUE;
    this.questObjective = '走到中央【漆黑测验魔石碑】前进行年度测试 (按 [F] 交互)';

    // 世界持久化标记
    this.flags = new Set();
    this.gatheredHerbs = new Set();
    this.brokenProps = new Set();
    this.visitedScenes = new Set(['xiao_plaza']);

    // 后山试炼进度追踪
    this.mountainWolvesTotal = 2;
    this.mountainWolvesDefeated = 0;
    this.mountainHerbsTotal = 3;
  }

  isPhase(phase) {
    return this.phase === phase;
  }

  isPhaseAtLeast(phase) {
    return this.phase >= phase;
  }

  setObjective(objectiveText) {
    this.questObjective = objectiveText;
    globalEvents.emit('questObjectiveChanged', objectiveText);
  }

  setPhase(newPhase, objectiveText = null) {
    if (newPhase < this.phase) return;
    this.phase = newPhase;
    if (objectiveText) {
      this.setObjective(objectiveText);
    }
    globalEvents.emit('storyPhaseChanged', newPhase);
  }

  addFlag(flag) {
    this.flags.add(flag);
    globalEvents.emit('flagAdded', flag);
  }

  hasFlag(flag) {
    return this.flags.has(flag);
  }

  markSceneVisited(sceneId) {
    if (sceneId) this.visitedScenes.add(sceneId);
  }

  hasVisitedScene(sceneId) {
    return this.visitedScenes.has(sceneId);
  }

  // 检查后山试炼是否全部达标 (击退全部赤尾狼 + 采集全部3株灵药)
  isMountainTrialReady() {
    return (
      this.mountainWolvesDefeated >= this.mountainWolvesTotal &&
      this.gatheredHerbs.size >= this.mountainHerbsTotal
    );
  }

  getMountainTrialObjective() {
    const w = Math.min(this.mountainWolvesDefeated, this.mountainWolvesTotal);
    const h = Math.min(this.gatheredHerbs.size, this.mountainHerbsTotal);
    return `后山试炼：击退赤尾狼 (${w}/${this.mountainWolvesTotal}) | 采集炼药灵草 (${h}/${this.mountainHerbsTotal})`;
  }

  // 获取当前主线任务应该指向的推荐场景
  getCurrentQuestTargetScene() {
    switch (this.phase) {
      case StoryPhase.PHASE_0_PROLOGUE: return 'xiao_plaza';
      case StoryPhase.PHASE_1_DIVORCE: return 'xiao_hall';
      case StoryPhase.PHASE_2_POST_DIVORCE: return 'xiao_mountain';
      case StoryPhase.PHASE_3_MOUNTAIN_TRAINED:
        if (!this.hasFlag('borrowed_from_xuner')) return 'xiao_mountain';
        if (!this.hasFlag('bought_liquid_herbs')) return 'wutan_street';
        return 'xiao_cave';
      case StoryPhase.PHASE_4_ALCHEMY_SUCCESS: return 'wutan_auction';
      case StoryPhase.PHASE_5_MARKET_TRADED: return 'xiao_arena';
      case StoryPhase.PHASE_6_ARENA_VICTORY: return 'jialie_dungeon';
      case StoryPhase.PHASE_7_DUNGEON_CLEARED: return 'canaan_exam';
      default: return 'xiao_plaza';
    }
  }

  // 场景是否对玩家开放 (地理逻辑解锁)
  isSceneUnlocked(sceneId) {
    switch (sceneId) {
      case 'xiao_plaza':
        return true;
      case 'xiao_hall':
        return this.isPhaseAtLeast(StoryPhase.PHASE_1_DIVORCE);
      case 'xiao_mountain':
        return this.isPhaseAtLeast(StoryPhase.PHASE_2_POST_DIVORCE);
      case 'xiao_cave':
      case 'wutan_street':
        return this.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED);
      case 'wutan_auction':
        return this.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
      case 'xiao_arena':
        return this.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED);
      case 'jialie_dungeon':
        return this.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY);
      case 'canaan_exam':
        return this.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED);
      default:
        return false;
    }
  }
}
