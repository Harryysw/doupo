/**
 * 斗气境界成长配置表 (策划专区)
 * 每次剧情突破均带来真实的气血上限、攻击倍率、移速与斗气回复质变
 */
export const RealmsConfig = {
  qi_3: {
    id: 'qi_3',
    title: '斗之气：三段',
    maxHp: 100,
    attackMult: 1.0,
    speed: 260,
    douqiRegen: 6
  },
  qi_7: {
    id: 'qi_7',
    title: '斗之气：七段',
    maxHp: 150,
    attackMult: 1.25,
    speed: 280,
    douqiRegen: 9
  },
  qi_9: {
    id: 'qi_9',
    title: '斗之气：九段',
    maxHp: 190,
    attackMult: 1.45,
    speed: 295,
    douqiRegen: 12
  },
  douzhe_1: {
    id: 'douzhe_1',
    title: '一星斗者',
    maxHp: 240,
    attackMult: 1.7,
    speed: 310,
    douqiRegen: 15
  }
};
