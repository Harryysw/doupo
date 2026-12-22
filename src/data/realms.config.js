/**
 * 斗气境界与灵魂力成长配置表 (策划专区)
 * 每次剧情突破均带来真实的气血上限、攻击倍率、移速、斗气回复与灵魂力上限/阶位质变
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
    soulTier: '凡境初窥'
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
    soulTier: '凡境感知'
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
    soulTier: '凡境敏锐'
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
    soulTier: '凡境通明'
  }
};
