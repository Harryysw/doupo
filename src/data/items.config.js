/**
 * 道具与物资配置表
 */
export const ItemsConfig = {
  herb_ziye: {
    id: 'herb_ziye',
    name: '紫叶兰草',
    desc: '生长于后山阴凉处的初级药草，筑基灵液的核心主药。',
    icon: '🌿',
    type: 'material'
  },
  herb_xisui: {
    id: 'herb_xisui',
    name: '洗髓花',
    desc: '通经活络的珍贵草药，能洗练骨髓与郁结经脉。',
    icon: '🌸',
    type: 'material'
  },
  potion_hp: {
    id: 'potion_hp',
    name: '回春散',
    desc: '一品初级疗伤药，服用后瞬间恢复 45 点气血值。',
    icon: '🧪',
    type: 'consumable',
    healAmount: 45,
    cooldown: 8.0
  },
  coin: {
    id: 'coin',
    name: '金币',
    desc: '加玛帝国的流通货币。',
    icon: '🪙',
    type: 'currency'
  }
};
