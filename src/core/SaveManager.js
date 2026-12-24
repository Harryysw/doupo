import { globalEvents } from './EventBus.js';
import { REALM_ORDER } from '../data/realms.config.js';
import { SceneRegistry } from '../data/scenes/index.js';

export const SAVES_STORAGE_KEY = 'doupo_saves_v1';
export const SAVE_SCHEMA_VERSION = 3;

export const VALID_SCENE_IDS = new Set(Object.keys(SceneRegistry));
export const VALID_REALM_IDS = new Set(REALM_ORDER);
export const VALID_SKILL_IDS = new Set(['attack', 'space', 'q', 'e', 'r']);

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/**
 * 逐级迁移旧版存档快照 (v1 -> v2 -> v3)，不修改入参原对象
 */
export function migrateSave(rawSnapshot) {
  if (!isPlainObject(rawSnapshot)) return null;

  const snap = JSON.parse(JSON.stringify(rawSnapshot));
  const rawVersion = Number.isInteger(snap.version) ? snap.version : 1;

  // v1 -> v2: 补全境界成长、灵魂力、纳戒 items 与场景访问列表
  if (rawVersion < 2) {
    snap.player = isPlainObject(snap.player) ? snap.player : {};
    snap.story = isPlainObject(snap.story) ? snap.story : {};
    snap.inventory = isPlainObject(snap.inventory) ? snap.inventory : {};

    if (!isPlainObject(snap.inventory.items)) {
      snap.inventory.items = {
        potion_hp: Number.isFinite(snap.inventory.potions) ? Math.max(0, snap.inventory.potions) : 2,
        ...(isPlainObject(snap.inventory.herbs) ? snap.inventory.herbs : {})
      };
    }
    snap.player.realmId = snap.player.realmId || 'qi_3';
    snap.player.bonusMaxHp = Number.isFinite(snap.player.bonusMaxHp) ? snap.player.bonusMaxHp : 0;
    snap.player.bonusMaxSoul = Number.isFinite(snap.player.bonusMaxSoul) ? snap.player.bonusMaxSoul : 0;
    snap.player.cultivationExp = Number.isFinite(snap.player.cultivationExp) ? snap.player.cultivationExp : 0;
    snap.player.liquidBuffTimer = Number.isFinite(snap.player.liquidBuffTimer) ? snap.player.liquidBuffTimer : 0;
    snap.player.meridianInjury = !!snap.player.meridianInjury;
    snap.player.unlockedSkills = Array.isArray(snap.player.unlockedSkills)
      ? snap.player.unlockedSkills
      : ['attack', 'space'];
    snap.player.skillProficiency = isPlainObject(snap.player.skillProficiency)
      ? { q: 0, e: 0, r: 0, ...snap.player.skillProficiency }
      : { q: 0, e: 0, r: 0 };
    snap.story.visitedScenes = Array.isArray(snap.story.visitedScenes)
      ? snap.story.visitedScenes
      : ['xiao_plaza'];
    snap.version = 2;
  }

  // v2 -> v3: 统一 Schema v3 规范字段（羁绊、玄重尺姿态、数组去重、合法数字归一化）
  if ((snap.version || 2) < 3) {
    snap.player = isPlainObject(snap.player) ? snap.player : {};
    snap.story = isPlainObject(snap.story) ? snap.story : {};
    snap.inventory = isPlainObject(snap.inventory) ? snap.inventory : {};

    snap.player.x = Number.isFinite(snap.player.x) ? snap.player.x : 0;
    snap.player.y = Number.isFinite(snap.player.y) ? snap.player.y : 0;
    snap.player.hasHeavyRuler = !!snap.player.hasHeavyRuler;
    snap.player.heavyRulerMode = snap.player.heavyRulerMode === 'wield' ? 'wield' : 'carry';
    snap.player.bonds = {
      xuner: 10,
      xiaoyu: 0,
      yafei: 0,
      yaolao: 10,
      ...(isPlainObject(snap.player.bonds) ? snap.player.bonds : {})
    };
    snap.player.gongfa = isPlainObject(snap.player.gongfa) ? snap.player.gongfa : null;
    snap.story.flags = Array.isArray(snap.story.flags) ? Array.from(new Set(snap.story.flags)) : [];
    snap.story.gatheredHerbs = Array.isArray(snap.story.gatheredHerbs) ? Array.from(new Set(snap.story.gatheredHerbs)) : [];
    snap.story.brokenProps = Array.isArray(snap.story.brokenProps) ? Array.from(new Set(snap.story.brokenProps)) : [];
    snap.story.visitedScenes = Array.isArray(snap.story.visitedScenes) ? Array.from(new Set(snap.story.visitedScenes)) : ['xiao_plaza'];
    snap.story.questObjective = typeof snap.story.questObjective === 'string'
      ? snap.story.questObjective
      : '继续探索乌坦城主线剧情';
    snap.inventory.coins = Number.isFinite(snap.inventory.coins) ? Math.max(0, snap.inventory.coins) : 50;
    snap.inventory.items = isPlainObject(snap.inventory.items) ? snap.inventory.items : {};
    snap.version = SAVE_SCHEMA_VERSION;
  }

  return snap;
}

/**
 * 校验存档快照的关键字段白名单与数值范围
 */
export function validateSave(snapshot) {
  const errors = [];
  if (!isPlainObject(snapshot)) {
    return { valid: false, errors: ['存档快照不是有效对象'] };
  }

  if (!Number.isInteger(snapshot.version) || snapshot.version < 1 || snapshot.version > SAVE_SCHEMA_VERSION) {
    errors.push(`不支持的存档版本: ${snapshot.version}`);
  }

  if (typeof snapshot.sceneId !== 'string' || !VALID_SCENE_IDS.has(snapshot.sceneId)) {
    errors.push(`非法场景 ID: ${snapshot.sceneId}`);
  }

  if (!isPlainObject(snapshot.story)) {
    errors.push('缺少 story 状态字段');
  } else {
    if (!Number.isInteger(snapshot.story.phase) || snapshot.story.phase < 0 || snapshot.story.phase > 8) {
      errors.push(`非法剧情阶段 phase: ${snapshot.story.phase}`);
    }
  }

  if (!isPlainObject(snapshot.player)) {
    errors.push('缺少 player 状态字段');
  } else {
    if (typeof snapshot.player.realmId !== 'string' || !VALID_REALM_IDS.has(snapshot.player.realmId)) {
      errors.push(`非法境界 ID: ${snapshot.player.realmId}`);
    }
    if (!Number.isFinite(snapshot.player.x) || !Number.isFinite(snapshot.player.y)) {
      errors.push('玩家坐标不是有限数字');
    }
    if (snapshot.player.hp !== undefined && (!Number.isFinite(snapshot.player.hp) || snapshot.player.hp < 0)) {
      errors.push(`非法气血值 hp: ${snapshot.player.hp}`);
    }
    if (snapshot.player.douqi !== undefined && (!Number.isFinite(snapshot.player.douqi) || snapshot.player.douqi < 0)) {
      errors.push(`非法斗气值 douqi: ${snapshot.player.douqi}`);
    }
    if (Array.isArray(snapshot.player.unlockedSkills)) {
      for (const s of snapshot.player.unlockedSkills) {
        if (!VALID_SKILL_IDS.has(s)) {
          errors.push(`非法技能 ID: ${s}`);
        }
      }
    } else if (snapshot.player.unlockedSkills !== undefined) {
      errors.push('unlockedSkills 必须为数组');
    }
  }

  if (!isPlainObject(snapshot.inventory)) {
    errors.push('缺少 inventory 字段');
  } else {
    if (!Number.isFinite(snapshot.inventory.coins) || snapshot.inventory.coins < 0) {
      errors.push(`非法金币数 coins: ${snapshot.inventory.coins}`);
    }
    if (isPlainObject(snapshot.inventory.items)) {
      for (const [k, qty] of Object.entries(snapshot.inventory.items)) {
        if (!Number.isFinite(qty) || qty < 0) {
          errors.push(`非法物品数量 ${k}: ${qty}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * 本地存档管理器 (SaveManager)
 * 支持 1 个自动存档槽(auto) + 3 个手动存档槽(slot_1 ~ slot_3)
 * 内置 Schema v3 迁移、白名单校验、原子写入回滚与损坏保护
 */
export class SaveManager {
  constructor(storage = null) {
    this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    this.lastError = null;
    this.saves = this._readAll();
  }

  _readAll() {
    if (!this.storage) return {};
    try {
      const raw = this.storage.getItem(SAVES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return isPlainObject(parsed) ? parsed : {};
    } catch (err) {
      this.lastError = '存档数据已损坏，已保留原始数据避免覆盖';
      console.warn('存档读取失败:', err);
      return {};
    }
  }

  _writeAll(nextSaves) {
    if (!this.storage) {
      this.lastError = '当前环境不支持本地存储';
      return false;
    }
    try {
      const serialized = JSON.stringify(nextSaves);
      this.storage.setItem(SAVES_STORAGE_KEY, serialized);
      this.lastError = null;
      return true;
    } catch (err) {
      this.lastError = '存档写入失败（本地存储空间不足或权限受限）';
      console.warn('存档写入失败:', err);
      return false;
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
      version: SAVE_SCHEMA_VERSION,
      savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      sceneId: sceneManager.currentSceneId,
      sceneName: sceneManager.currentSceneData ? sceneManager.currentSceneData.name : sceneManager.currentSceneId,
      player: {
        x: Math.round(player.x),
        y: Math.round(player.y),
        realmId: player.realmId,
        douqiTitle: player.douqiTitle,
        bonusMaxHp: player.bonusMaxHp || 0,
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
        unlockedSkills: Array.from(player.unlockedSkills || ['attack', 'space']),
        skillProficiency: { ...(player.skillProficiency || { q: 0, e: 0, r: 0 }) }
      },
      story: {
        phase: storyManager.phase,
        questObjective: storyManager.questObjective,
        flags: Array.from(storyManager.flags || []),
        gatheredHerbs: Array.from(storyManager.gatheredHerbs || []),
        brokenProps: Array.from(storyManager.brokenProps || []),
        visitedScenes: Array.from(storyManager.visitedScenes || ['xiao_plaza']),
        mountainWolvesDefeated: storyManager.mountainWolvesDefeated || 0
      },
      inventory: {
        coins: inventorySystem.coins,
        potions: inventorySystem.potions,
        herbs: { ...(inventorySystem.herbs || {}) },
        items: { ...(inventorySystem.items || {}) }
      }
    };

    const check = validateSave(snapshot);
    if (!check.valid) {
      this.lastError = `存档校验失败: ${check.errors.join('; ')}`;
      globalEvents.emit('saveError', { slotId, message: this.lastError });
      return false;
    }

    const nextSaves = { ...this.saves, [slotId]: snapshot };
    if (!this._writeAll(nextSaves)) {
      globalEvents.emit('saveError', { slotId, message: this.lastError });
      globalEvents.emit('spawnDamageText', {
        x: player.x,
        y: player.y - 36,
        text: '⚠️ 存档写入失败，请检查浏览器存储空间！',
        color: '#ff4757',
        size: 16
      });
      return false;
    }

    this.saves = nextSaves;
    globalEvents.emit('saveUpdated', { slotId, snapshot });
    return true;
  }

  loadFromSlot(slotId, { player, storyManager, inventorySystem, sceneManager }) {
    const raw = this.saves[slotId];
    if (!raw) {
      this.lastError = '该槽位暂无存档';
      return false;
    }

    // 先迁移与白名单校验，失败时绝不修改现有运行态也不覆盖原始存档
    const snap = migrateSave(raw);
    const check = validateSave(snap);
    if (!check.valid) {
      this.lastError = `读档失败（存档损坏或不兼容）: ${check.errors.join('; ')}`;
      globalEvents.emit('saveError', { slotId, message: this.lastError });
      return false;
    }

    // 1. 恢复剧情状态
    storyManager.phase = snap.story.phase;
    storyManager.questObjective = snap.story.questObjective;
    storyManager.flags = new Set(snap.story.flags || []);
    storyManager.gatheredHerbs = new Set(snap.story.gatheredHerbs || []);
    storyManager.brokenProps = new Set(snap.story.brokenProps || []);
    storyManager.visitedScenes = new Set(snap.story.visitedScenes || ['xiao_plaza']);
    storyManager.mountainWolvesDefeated = snap.story.mountainWolvesDefeated || 0;
    globalEvents.emit('questObjectiveChanged', storyManager.questObjective);
    globalEvents.emit('storyPhaseChanged', storyManager.phase);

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
    player.gongfa = snap.player.gongfa ? { ...snap.player.gongfa } : null;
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
    globalEvents.emit('gongfaChanged', player.gongfa);
    globalEvents.emit('rulerChanged', { hasHeavyRuler: player.hasHeavyRuler, mode: player.heavyRulerMode });
    globalEvents.emit('bondChanged', { ...player.bonds });
    globalEvents.emit('skillProficiencyChanged', { ...player.skillProficiency });

    // 3. 恢复纳戒背包与金币
    inventorySystem.coins = snap.inventory.coins ?? 50;
    inventorySystem.items = { ...(snap.inventory.items || {}) };
    if (typeof inventorySystem._updateUI === 'function') {
      inventorySystem._updateUI();
    }
    globalEvents.emit('inventoryChanged', inventorySystem);

    // 4. 加载目标场景与坐标
    sceneManager.loadScene(snap.sceneId, { x: snap.player.x, y: snap.player.y });
    this.lastError = null;
    return true;
  }

  deleteSlot(slotId) {
    if (this.saves[slotId]) {
      const nextSaves = { ...this.saves };
      delete nextSaves[slotId];
      if (!this._writeAll(nextSaves)) return false;
      this.saves = nextSaves;
      globalEvents.emit('saveUpdated', { slotId, snapshot: null });
      return true;
    }
    return false;
  }
}
