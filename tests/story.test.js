import { describe, it, expect } from 'vitest';
import { StoryManager, StoryPhase } from '../src/core/StoryManager.js';
import { MainQuestSteps, evaluateSideQuests } from '../src/data/quests.config.js';
import { SceneRegistry } from '../src/data/scenes/index.js';

describe('T1: StoryManager & Chapter 1 Progression', () => {
  it('progresses phases monotonically and never regresses', () => {
    const sm = new StoryManager();
    expect(sm.phase).toBe(StoryPhase.PHASE_0_PROLOGUE);
    sm.setPhase(StoryPhase.PHASE_3_MOUNTAIN_TRAINED, '目标测试');
    expect(sm.phase).toBe(StoryPhase.PHASE_3_MOUNTAIN_TRAINED);
    sm.setPhase(StoryPhase.PHASE_1_DIVORCE, '不应回退');
    expect(sm.phase).toBe(StoryPhase.PHASE_3_MOUNTAIN_TRAINED);
  });

  it('enforces borrow -> buy herbs -> refine liquid routing in PHASE_3', () => {
    const sm = new StoryManager();
    sm.setPhase(StoryPhase.PHASE_3_MOUNTAIN_TRAINED);

    expect(sm.isSceneUnlocked('wutan_street')).toBe(true);
    expect(sm.isSceneUnlocked('wutan_auction')).toBe(false);
    expect(sm.getCurrentQuestTargetScene()).toBe('xiao_mountain');
    expect(SceneRegistry.xiao_cave(sm).onEnterCutscene).toBeNull();

    sm.addFlag('borrowed_from_xuner');
    expect(sm.getCurrentQuestTargetScene()).toBe('wutan_street');
    expect(SceneRegistry.xiao_cave(sm).onEnterCutscene).toBeNull();

    sm.addFlag('bought_liquid_herbs');
    expect(sm.getCurrentQuestTargetScene()).toBe('xiao_cave');
    expect(SceneRegistry.xiao_cave(sm).onEnterCutscene?.onCompleteAction).toBe('yaoLaoRefinesLiquid');
  });

  it('unlocks all 9 scenes strictly according to Chapter 1 phase gates', () => {
    const sm = new StoryManager();
    expect(sm.isSceneUnlocked('xiao_plaza')).toBe(true);
    expect(sm.isSceneUnlocked('xiao_hall')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_1_DIVORCE);
    expect(sm.isSceneUnlocked('xiao_hall')).toBe(true);
    expect(sm.isSceneUnlocked('xiao_mountain')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_2_POST_DIVORCE);
    expect(sm.isSceneUnlocked('xiao_mountain')).toBe(true);
    expect(sm.isSceneUnlocked('wutan_street')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
    expect(sm.isSceneUnlocked('wutan_auction')).toBe(true);
    expect(sm.isSceneUnlocked('xiao_arena')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_5_MARKET_TRADED);
    expect(sm.isSceneUnlocked('xiao_arena')).toBe(true);
    expect(sm.isSceneUnlocked('jialie_dungeon')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_6_ARENA_VICTORY);
    expect(sm.isSceneUnlocked('jialie_dungeon')).toBe(true);
    expect(sm.isSceneUnlocked('canaan_exam')).toBe(false);

    sm.setPhase(StoryPhase.PHASE_7_DUNGEON_CLEARED);
    expect(sm.isSceneUnlocked('canaan_exam')).toBe(true);
  });

  it('validates standardized MainQuestSteps schema and canon tags', () => {
    expect(MainQuestSteps).toHaveLength(8);
    const validScenes = new Set(Object.keys(SceneRegistry));
    const validTags = new Set(['CANON', 'ADAPTATION', 'ORIGINAL']);

    for (let i = 0; i < MainQuestSteps.length; i++) {
      const step = MainQuestSteps[i];
      expect(step.phase).toBe(i);
      expect(validScenes.has(step.targetScene)).toBe(true);
      expect(validTags.has(step.canonTag)).toBe(true);
      expect(Array.isArray(step.prerequisites)).toBe(true);
      expect(Array.isArray(step.rewards)).toBe(true);
      expect(typeof step.completionCondition).toBe('string');
      expect(step.isRequired).toBe(true);
    }
  });

  it('tracks side quest sq_xiaoyu accurately via xiaoyu_bath_done & xiaoyu_gift_received', () => {
    const sm = new StoryManager();
    const inv = { coins: 50 };

    let sq = evaluateSideQuests(sm, inv).find((q) => q.id === 'sq_xiaoyu');
    expect(sq.completed).toBe(false);
    expect(sq.progressText).toBe('0 / 2');

    sm.addFlag('xiaoyu_bath_done');
    sq = evaluateSideQuests(sm, inv).find((q) => q.id === 'sq_xiaoyu');
    expect(sq.completed).toBe(false);
    expect(sq.progressText).toBe('1 / 2');

    sm.addFlag('xiaoyu_gift_received');
    sq = evaluateSideQuests(sm, inv).find((q) => q.id === 'sq_xiaoyu');
    expect(sq.completed).toBe(true);
  });

  it('renders all 9 scenes across all 9 phases without throwing', () => {
    for (const [sceneId, builder] of Object.entries(SceneRegistry)) {
      for (let phase = 0; phase <= 8; phase++) {
        const sm = new StoryManager();
        sm.phase = phase;
        const scene = builder(sm);
        expect(scene.id).toBe(sceneId);
        expect(Array.isArray(scene.npcs)).toBe(true);
        expect(Array.isArray(scene.doors)).toBe(true);
      }
    }
  });
});
