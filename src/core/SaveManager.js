import { globalEvents } from './EventBus.js';

const SAVES_STORAGE_KEY = 'doupo_saves_v1';

/**
 * 本地存档管理器 (SaveManager)
 * 支持 1 个自动存档槽(auto) + 3 个手动存档槽(slot_1 ~ slot_3)，完整保存并恢复第一关所有状态
 */
export class SaveManager {
  constructor() {
    this.saves = this._readAll();
  }

  _readAll() {
    try {
      const raw = localStorage.getItem(SAVES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  _writeAll() {
    try {
      localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(this.saves));
    } catch (err) {
      console.warn('存档写入失败:', err);
    }
  }

  listSlots() {
    return ['auto', 'slot_1', 'slot_2', 'slot_3'].map((slotId) => ({
      slotId,
      label: slotId === 'auto' ? '自动存档' : `手动存档 ${slotId.slice(-1)}`,
      data: this.saves[slotId] || null
    }));
  }

  saveToSlot(slotId, { player, storyManager, inventorySystem, sceneManager }) {
    if (!player || !storyManager || !inventorySystem || !sceneManager) return false;

    const snapshot = {
      version: 2,
      savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      sceneId: sceneManager.currentSceneId,
      sceneName: sceneManager.currentSceneData ? sceneManager.currentSceneData.name : sceneManager.currentSceneId,
      player: {
        x: Math.round(player.x),
        y: Math.round(player.y),
        realmId: player.realmId,
        douqiTitle: player.douqiTitle,
        bonusMaxHp: player.bonusMaxHp,
        bonusMaxSoul: player.bonusMaxSoul || 0,
        hp: Math.round(player.hp),
        douqi: Math.round(player.douqi),
        soul: Math.round(player.soul ?? player.maxSoul),
        cultivationExp: Math.round(player.cultivationExp || 0),
        liquidBuffTimer: Math.round(player.liquidBuffTimer || 0),
        meridianInjury: !!player.meridianInjury,
        gongfa: player.gongfa ? { ...player.gongfa } : null,
        hasHeavyRuler: !!player.hasHeavyRuler,
        heavyRulerMode: player.heavyRulerMode || 'carry',
        bonds: { ...(player.bonds || {}) },
        unlockedSkills: Array.from(player.unlockedSkills),
        skillProficiency: { ...(player.skillProficiency || { q: 0, e: 0, r: 0 }) }
      },
      story: {
        phase: storyManager.phase,
        questObjective: storyManager.questObjective,
        flags: Array.from(storyManager.flags),
        gatheredHerbs: Array.from(storyManager.gatheredHerbs),
        brokenProps: Array.from(storyManager.brokenProps),
        visitedScenes: Array.from(storyManager.visitedScenes || ['xiao_plaza']),
        mountainWolvesDefeated: storyManager.mountainWolvesDefeated
      },
      inventory: {
        coins: inventorySystem.coins,
        potions: inventorySystem.potions,
        herbs: { ...inventorySystem.herbs },
        items: { ...inventorySystem.items }
      }
    };

    this.saves[slotId] = snapshot;
    this._writeAll();
    globalEvents.emit('saveUpdated', { slotId, snapshot });
    return true;
  }

  loadFromSlot(slotId, { player, storyManager, inventorySystem, sceneManager }) {
    const snap = this.saves[slotId];
    if (!snap) return false;

    // 1. 恢复剧情状态
    storyManager.phase = snap.story.phase;
    storyManager.questObjective = snap.story.questObjective;
    storyManager.flags = new Set(snap.story.flags || []);
    storyManager.gatheredHerbs = new Set(snap.story.gatheredHerbs || []);
    storyManager.brokenProps = new Set(snap.story.brokenProps || []);
    storyManager.visitedScenes = new Set(snap.story.visitedScenes || ['xiao_plaza']);
    storyManager.mountainWolvesDefeated = snap.story.mountainWolvesDefeated || 0;
    globalEvents.emit('questObjectiveChanged', storyManager.questObjective);

    // 2. 恢复玩家境界、修为、暗伤与斗技熟练度
    player.bonusMaxHp = snap.player.bonusMaxHp || 0;
    player.bonusMaxSoul = snap.player.bonusMaxSoul || 0;
    player.setRealm(snap.player.realmId || 'qi_3', false);
    player.hp = Math.min(player.maxHp, Math.max(1, snap.player.hp || player.maxHp));
    player.douqi = Math.min(player.maxDouqi, snap.player.douqi ?? player.maxDouqi);
    player.soul = Math.min(player.maxSoul, snap.player.soul ?? player.maxSoul);
    player.cultivationExp = snap.player.cultivationExp || 0;
    player.liquidBuffTimer = snap.player.liquidBuffTimer || 0;
    player.meridianInjury = !!snap.player.meridianInjury;
    player.gongfa = snap.player.gongfa || null;
    player.hasHeavyRuler = !!snap.player.hasHeavyRuler;
    player.heavyRulerMode = snap.player.heavyRulerMode || 'carry';
    player.bonds = { xuner: 10, xiaoyu: 0, yafei: 0, yaolao: 10, ...(snap.player.bonds || {}) };
    player.isMeditating = false;
    player.isDead = false;
    player.unlockedSkills = new Set(snap.player.unlockedSkills || ['attack', 'space']);
    player.skillProficiency = { q: 0, e: 0, r: 0, ...(snap.player.skillProficiency || {}) };

    globalEvents.emit('playerHpChanged', { hp: player.hp, maxHp: player.maxHp });
    globalEvents.emit('playerDouqiChanged', { douqi: player.douqi, maxDouqi: player.maxDouqi });
    globalEvents.emit('playerSoulChanged', { soul: player.soul, maxSoul: player.maxSoul });
    globalEvents.emit('playerExpChanged', player.getExpProgress());
    globalEvents.emit('playerBuffChanged', {
      liquidBuffTimer: player.liquidBuffTimer,
      meridianInjury: player.meridianInjury
    });
    globalEvents.emit('douqiTitleChanged', player.douqiTitle);
    globalEvents.emit('soulTierChanged', player.soulTier);
    globalEvents.emit('syncUnlockedSkills', Array.from(player.unlockedSkills));

    // 3. 恢复纳戒背包与金币（兼容 v1 旧档）
    inventorySystem.coins = snap.inventory.coins ?? 50;
    if (snap.inventory.items) {
      inventorySystem.items = { ...snap.inventory.items };
    } else {
      inventorySystem.items = {
        potion_hp: snap.inventory.potions ?? 2,
        ...(snap.inventory.herbs || {})
      };
    }
    inventorySystem._updateUI();
    globalEvents.emit('inventoryChanged', inventorySystem);

    // 4. 加载目标场景与坐标
    sceneManager.loadScene(snap.sceneId, { x: snap.player.x, y: snap.player.y });
    return true;
  }

  deleteSlot(slotId) {
    if (this.saves[slotId]) {
      delete this.saves[slotId];
      this._writeAll();
      globalEvents.emit('saveUpdated', { slotId, snapshot: null });
    }
  }
}
