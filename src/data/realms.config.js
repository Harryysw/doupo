/**
 * 斗气境界与灵魂力成长配置表 (策划专区)
 * 完整覆盖第一章连续境界阶梯：斗之气三段 → 四段 → 五段 → 六段 → 七段 → 八段 → 九段 → 一星斗者
 * 灵魂境界严格遵循原著设定（凡境初期 → 凡境中期）
 */
export const REALM_ORDER = [
  'qi_3',
  'qi_4',
  'qi_5',
  'qi_6',
  'qi_7',
  'qi_8',
  'qi_9',
  'douzhe_1'
];

export const RealmsConfig = {
  qi_3: {
    id: 'qi_3',
    title: '斗之气：三段',
    maxHp: 100,
    attackMult: 1.0,
    speed: 260,
    douqiRegen: 6,
    soulMax: 40,
    soulRegen: 3,
    soulTier: '凡境初期',
    expToNext: 100,
    nextRealmId: 'qi_4'
  },
  qi_4: {
    id: 'qi_4',
    title: '斗之气：四段',
    maxHp: 112,
    attackMult: 1.06,
    speed: 265,
    douqiRegen: 7,
    soulMax: 48,
    soulRegen: 3.5,
    soulTier: '凡境初期',
    expToNext: 120,
    nextRealmId: 'qi_5'
  },
  qi_5: {
    id: 'qi_5',
    title: '斗之气：五段',
    maxHp: 125,
    attackMult: 1.12,
    speed: 270,
    douqiRegen: 7.5,
    soulMax: 55,
    soulRegen: 4,
    soulTier: '凡境初期',
    expToNext: 140,
    nextRealmId: 'qi_6'
  },
  qi_6: {
    id: 'qi_6',
    title: '斗之气：六段',
    maxHp: 138,
    attackMult: 1.18,
    speed: 275,
    douqiRegen: 8,
    soulMax: 62,
    soulRegen: 4.5,
    soulTier: '凡境初期',
    expToNext: 160,
    nextRealmId: 'qi_7'
  },
  qi_7: {
    id: 'qi_7',
    title: '斗之气：七段',
    maxHp: 155,
    attackMult: 1.26,
    speed: 282,
    douqiRegen: 9,
    soulMax: 72,
    soulRegen: 5,
    soulTier: '凡境初期',
    expToNext: 200,
    nextRealmId: 'qi_8'
  },
  qi_8: {
    id: 'qi_8',
    title: '斗之气：八段',
    maxHp: 172,
    attackMult: 1.35,
    speed: 288,
    douqiRegen: 10.5,
    soulMax: 84,
    soulRegen: 5.5,
    soulTier: '凡境初期',
    expToNext: 240,
    nextRealmId: 'qi_9'
  },
  qi_9: {
    id: 'qi_9',
    title: '斗之气：九段',
    maxHp: 195,
    attackMult: 1.46,
    speed: 296,
    douqiRegen: 12,
    soulMax: 98,
    soulRegen: 6,
    soulTier: '凡境初期',
    expToNext: 260,
    nextRealmId: 'douzhe_1',
    breakthroughItem: 'qi_pill',
    breakthroughHint: '需先获得【聚气散】，并在溶洞或纳戒中凝气成旋突破至一星斗者'
  },
  douzhe_1: {
    id: 'douzhe_1',
    title: '一星斗者',
    maxHp: 245,
    attackMult: 1.72,
    speed: 312,
    douqiRegen: 15,
    soulMax: 125,
    soulRegen: 8,
    soulTier: '凡境中期',
    expToNext: 0,
    nextRealmId: null
  }
};

export function isRealmAtLeast(currentRealmId, targetRealmId) {
  const curIdx = REALM_ORDER.indexOf(currentRealmId);
  const tgtIdx = REALM_ORDER.indexOf(targetRealmId);
  return curIdx >= 0 && tgtIdx >= 0 && curIdx >= tgtIdx;
}
