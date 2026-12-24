import { describe, it, expect } from 'vitest';
import {
  SaveManager,
  SAVES_STORAGE_KEY,
  SAVE_SCHEMA_VERSION,
  migrateSave,
  validateSave
} from '../src/core/SaveManager.js';
import { StoryManager, StoryPhase } from '../src/core/StoryManager.js';

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map
  };
}

function createMockGameState() {
  const storyManager = new StoryManager();
  storyManager.setPhase(StoryPhase.PHASE_4_ALCHEMY_SUCCESS, '测试目标');
  storyManager.addFlag('borrowed_from_xuner');
  storyManager.addFlag('bought_liquid_herbs');

  const player = {
    x: 120,
    y: -80,
    realmId: 'qi_5',
    douqiTitle: '斗之气：五段',
    bonusMaxHp: 15,
    bonusMaxSoul: 10,
    maxHp: 125,
    hp: 95,
    maxDouqi: 100,
    douqi: 60,
    maxSoul: 65,
    soul: 50,
    soulTier: '凡境初期',
    cultivationExp: 45,
    liquidBuffTimer: 30,
    meridianInjury: false,
    gongfa: null,
    hasHeavyRuler: false,
    heavyRulerMode: 'carry',
    bonds: { xuner: 25, xiaoyu: 10, yafei: 0, yaolao: 20 },
    unlockedSkills: new Set(['attack', 'space', 'q']),
    skillProficiency: { q: 20, e: 0, r: 0 },
    setRealm(id) {
      this.realmId = id;
    },
    getExpProgress() {
      return { current: this.cultivationExp, needed: 140 };
    }
  };

  const inventorySystem = {
    coins: 20,
    potions: 2,
    herbs: {},
    items: { potion_hp: 2, foundation_liquid: 2 },
    _updateUI() {}
  };

  const loadedCalls = [];
  const sceneManager = {
    currentSceneId: 'xiao_cave',
    currentSceneData: { name: '幽静溶洞 · 药鼎初鸣' },
    loadScene(id, pos) {
      loadedCalls.push({ id, pos });
    }
  };

  return { player, storyManager, inventorySystem, sceneManager, loadedCalls };
}

describe('T2: SaveManager Schema v3, Migration & Validation', () => {
  it('saves and loads a v3 snapshot round-trip accurately', () => {
    const storage = createMockStorage();
    const sm = new SaveManager(storage);
    const ctx = createMockGameState();

    const saved = sm.saveToSlot('slot_1', ctx);
    expect(saved).toBe(true);
    expect(sm.saves.slot_1.version).toBe(SAVE_SCHEMA_VERSION);

    // Modify state, then load back
    ctx.storyManager.phase = 0;
    ctx.inventorySystem.coins = 999;
    const loaded = sm.loadFromSlot('slot_1', ctx);
    expect(loaded).toBe(true);
    expect(ctx.storyManager.phase).toBe(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
    expect(ctx.inventorySystem.coins).toBe(20);
    expect(ctx.loadedCalls).toEqual([{ id: 'xiao_cave', pos: { x: 120, y: -80 } }]);
  });

  it('migrates legacy v1 snapshot cleanly to v3', () => {
    const v1 = {
      version: 1,
      sceneId: 'xiao_mountain',
      player: { x: 10, y: 20, hp: 80, douqi: 50 },
      story: { phase: 2, flags: ['a', 'a'] },
      inventory: { coins: 100, potions: 3, herbs: { herb_ziye: 1 } }
    };
    const migrated = migrateSave(v1);
    expect(migrated.version).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.player.realmId).toBe('qi_3');
    expect(migrated.inventory.items.potion_hp).toBe(3);
    expect(migrated.inventory.items.herb_ziye).toBe(1);
    expect(migrated.story.flags).toEqual(['a']);
    expect(validateSave(migrated).valid).toBe(true);
  });

  it('rejects invalid realmId, invalid sceneId, negative coins, and invalid skills without mutating live state', () => {
    const badSnap = {
      version: 3,
      sceneId: 'non_existent_scene',
      player: { x: 0, y: 0, realmId: 'dou_di_999', unlockedSkills: ['attack', 'hack_skill'] },
      story: { phase: 99 },
      inventory: { coins: -50, items: {} }
    };
    const res = validateSave(badSnap);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);

    const storage = createMockStorage({
      [SAVES_STORAGE_KEY]: JSON.stringify({ slot_1: badSnap })
    });
    const sm = new SaveManager(storage);
    const ctx = createMockGameState();
    const ok = sm.loadFromSlot('slot_1', ctx);
    expect(ok).toBe(false);
    // Live state remains untouched!
    expect(ctx.storyManager.phase).toBe(StoryPhase.PHASE_4_ALCHEMY_SUCCESS);
    expect(ctx.loadedCalls.length).toBe(0);
    // Original raw storage was NOT overwritten
    expect(storage.getItem(SAVES_STORAGE_KEY)).toContain('non_existent_scene');
  });

  it('handles corrupted JSON in localStorage safely without throwing', () => {
    const storage = createMockStorage({ [SAVES_STORAGE_KEY]: '{broken_json' });
    const sm = new SaveManager(storage);
    expect(sm.saves).toEqual({});
    expect(sm.lastError).toBeTruthy();
  });

  it('returns false and does not mutate in-memory saves when storage write fails', () => {
    const failingStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      }
    };
    const sm = new SaveManager(failingStorage);
    const ctx = createMockGameState();
    const ok = sm.saveToSlot('slot_1', ctx);
    expect(ok).toBe(false);
    expect(sm.saves.slot_1).toBeUndefined();
    expect(sm.lastError).toContain('写入失败');
  });
});
