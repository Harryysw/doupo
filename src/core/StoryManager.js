import { globalEvents } from './EventBus.js';

/**
 * 剧情阶段与世界状态机 (Story & World State Machine)
 * 管理全场景 NPC 动态演进、对白变更、人物离场与剧情阶段流转
 */
export const StoryPhase = {
  PHASE_0_PROLOGUE: 0,       // 开局：魔石碑前测验，族人讥讽，萧媚冷落
  PHASE_1_DIVORCE: 1,        // 正堂：纳兰退婚大戏，血书休书
  PHASE_2_POST_DIVORCE: 2,   // 退婚落幕：纳兰离去，萧战独坐，后山通道开启
  PHASE_3_MOUNTAIN_TRAINED: 3,// 后山：采药完成，赤尾狼除灭，瀑布溶洞开启
  PHASE_4_ALCHEMY_SUCCESS: 4,// 溶洞：筑基灵液出炉，斗之气七段，出山坊市开启
  PHASE_5_MARKET_TRADED: 5,  // 坊市：与雅妃完成交易，获得金币回春散，演武场开启
  PHASE_6_ARENA_VICTORY: 6,  // 演武：石碑验真，八极崩重创萧宁，地牢仓库开启
  PHASE_7_DUNGEON_CLEARED: 7 // 终局：斩杀加列怒，突破一星斗者
};

export class StoryManager {
  constructor() {
    this.phase = StoryPhase.PHASE_0_PROLOGUE;
    this.questObjective = '走到中央魔石碑前进行测试 (按 [F] 交互)';

    // 世界持久化标记
    this.flags = new Set();
    this.gatheredHerbs = new Set();
    this.brokenProps = new Set();
  }

  isPhase(phase) {
    return this.phase === phase;
  }

  isPhaseAtLeast(phase) {
    return this.phase >= phase;
  }

  setPhase(newPhase, objectiveText = null) {
    this.phase = newPhase;
    if (objectiveText) {
      this.questObjective = objectiveText;
      globalEvents.emit('questObjectiveChanged', objectiveText);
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

  // 获取当前主线任务应该指向的推荐场景
  getCurrentQuestTargetScene() {
    switch (this.phase) {
      case StoryPhase.PHASE_0_PROLOGUE: return 'xiao_plaza';
      case StoryPhase.PHASE_1_DIVORCE: return 'xiao_hall';
      case StoryPhase.PHASE_2_POST_DIVORCE: return 'xiao_mountain';
      case StoryPhase.PHASE_3_MOUNTAIN_TRAINED: return 'xiao_cave';
      case StoryPhase.PHASE_4_ALCHEMY_SUCCESS: return 'wutan_street';
      case StoryPhase.PHASE_5_MARKET_TRADED: return 'xiao_arena';
      case StoryPhase.PHASE_6_ARENA_VICTORY: return 'jialie_dungeon';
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
        return this.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED);
      case 'wutan_street':
      case 'wutan_auction':
        return this.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
      case 'xiao_arena':
        return this.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED);
      case 'jialie_dungeon':
        return this.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY);
      default:
        return false;
    }
  }
}
