/**
 * 斗气境界与灵魂力成长配置表 (策划专区)
 * 灵魂境界严格遵循原著设定（凡境 → 灵境 → 天境 → 帝境），第一关乌坦城处于凡境初期至凡境中期
 */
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
    soulTier: '凡境初期'
  },
  qi_7: {
    id: 'qi_7',
    title: '斗之气：七段',
    maxHp: 150,
    attackMult: 1.25,
    speed: 280,
    douqiRegen: 9,
    soulMax: 70,
    soulRegen: 5,
    soulTier: '凡境初期'
  },
  qi_9: {
    id: 'qi_9',
    title: '斗之气：九段',
    maxHp: 190,
    attackMult: 1.45,
    speed: 295,
    douqiRegen: 12,
    soulMax: 95,
    soulRegen: 6,
    soulTier: '凡境初期'
  },
  douzhe_1: {
    id: 'douzhe_1',
    title: '一星斗者',
    maxHp: 240,
    attackMult: 1.7,
    speed: 310,
    douqiRegen: 15,
    soulMax: 120,
    soulRegen: 8,
    soulTier: '凡境中期'
  }
};
