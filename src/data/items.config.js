/**
 * 统一物品与纳戒道具配置表
 * 分类：consumable(丹药灵液) | material(炼药灵材) | key(关键信物/兵器) | scroll(斗技卷轴) | currency(货币)
 */
export const ItemsConfig = {
  // === 消耗品 / 丹药灵液 ===
  potion_hp: {
    id: 'potion_hp',
    name: '回春散',
    category: 'consumable',
    desc: '一品初级疗伤药粉，服用后瞬间恢复 45 点气血，并可抚平【经脉暗伤】。',
    icon: '🧪',
    healAmount: 45,
    cooldown: 8.0,
    buyPrice: 20,
    sellPrice: 10
  },
  blood_clot_powder: {
    id: 'blood_clot_powder',
    name: '凝血散',
    category: 'consumable',
    desc: '萧炎成为斗者后亲手炼制的一品强效疗伤药！恢复 70 点气血并治愈暗伤，更是乌坦城坊市反杀加列家【回春散】的王牌！',
    icon: '🩸',
    healAmount: 70,
    buyPrice: 0,
    sellPrice: 45
  },
  soul_dew: {
    id: 'soul_dew',
    name: '凝神露',
    category: 'consumable',
    desc: '滋养识海的温和灵露，服用后立刻恢复 35 点灵魂力，便于控火炼药或洞察破绽。',
    icon: '💧',
    soulAmount: 35,
    buyPrice: 25,
    sellPrice: 12
  },
  foundation_liquid: {
    id: 'foundation_liquid',
    name: '筑基灵液',
    category: 'consumable',
    desc: '药老所授秘方炼制的温养灵液。浸泡吸收后立增 +120 斗气修为，并在 90 秒内使打坐吐纳效率翻倍！',
    icon: '⚗️',
    expAmount: 120,
    buffDuration: 90,
    sellPrice: 120
  },
  qi_pill: {
    id: 'qi_pill',
    name: '聚气散',
    category: 'consumable',
    desc: '四品奇丹（药老凑齐墨叶莲、蛇涎果、聚灵草亲炼），斗之气九段巅峰凝聚斗之气旋、晋升【一星斗者】的必备突破丹药。',
    icon: '🔮',
    breakthroughTarget: 'douzhe_1',
    sellPrice: 0
  },

  // === 炼药灵材 ===
  herb_ziye: {
    id: 'herb_ziye',
    name: '紫叶兰草',
    category: 'material',
    desc: '温润经脉的初级药草，炼制筑基灵液与凝血散的核心主药。',
    icon: '🌿',
    buyPrice: 18,
    sellPrice: 8
  },
  herb_xisui: {
    id: 'herb_xisui',
    name: '洗髓花',
    category: 'material',
    desc: '能洗练骨髓与郁结经脉的珍贵灵花，筑基灵液与凝血散必备辅药。',
    icon: '🌸',
    buyPrice: 24,
    sellPrice: 11
  },
  wood_core_1: {
    id: 'wood_core_1',
    name: '一阶木系魔核',
    category: 'material',
    desc: '蕴含浓郁木属生机的一阶魔兽晶核，炼制筑基灵液的核心药引。',
    icon: '🟢',
    buyPrice: 40,
    sellPrice: 20
  },

  // === 斗技卷轴 / 坊市捡漏 ===
  iron_plate_q: {
    id: 'iron_plate_q',
    name: '神秘黑铁片（吸掌）',
    category: 'scroll',
    skillId: 'q',
    desc: '在乌坦城坊市地摊捡漏淘得的漆黑铁片，内藏玄阶低级斗技【吸掌】！在纳戒中点击研习即可领悟。',
    icon: '🖤'
  },
  scroll_q: {
    id: 'scroll_q',
    name: '【吸掌】卷轴',
    category: 'scroll',
    skillId: 'q',
    desc: '玄阶低级斗技卷轴。在纳戒中点击【研习】即可领悟吸掌，将远敌强行拉至身前。',
    icon: '📜'
  },
  scroll_e: {
    id: 'scroll_e',
    name: '【八极崩】卷轴',
    category: 'scroll',
    skillId: 'e',
    desc: '玄阶高级近战斗技卷轴。研习后领悟八极崩，练至大成可叠加八重暗劲。',
    icon: '🔥'
  },
  scroll_r: {
    id: 'scroll_r',
    name: '【吹火掌】卷轴',
    category: 'scroll',
    skillId: 'r',
    desc: '玄阶低级斗技卷轴。与【吸掌】一吸一吐配合可触发【吸吐对冲】，威能堪比玄阶高级！',
    icon: '☄️'
  },

  // === 关键信物与兵器 ===
  heavy_ruler: {
    id: 'heavy_ruler',
    name: '玄重尺',
    category: 'key',
    desc: '焰陨玄铁所铸漆黑重尺，药老于萧炎晋升斗者后亲赠。按 [X] 切换姿态：背负时压制移速但打坐修为+25%/练桩熟练度+30%；持尺时重劈范围+22、攻击+22%、削韧×1.8！',
    icon: '🗡️'
  },
  divorce_scroll: {
    id: 'divorce_scroll',
    name: '血指休书',
    category: 'key',
    desc: '萧炎在迎客正堂咬破指尖立下的休书副本。三十年河东，三十年河西，莫欺少年穷！',
    icon: '🩸'
  },
  mittel_vip_card: {
    id: 'mittel_vip_card',
    name: '米特尔贵宾卡',
    category: 'key',
    desc: '雅妃亲赠的黑金贵宾卡，凭此卡在乌坦城米特尔拍卖场采购药材与丹药可享 8 折优惠。',
    icon: '💳'
  },
  canaan_token: {
    id: 'canaan_token',
    name: '迦南录取玉牌',
    category: 'key',
    desc: '若琳导师亲授的迦南学院录取信物，并附带特批一年出城历练假期。',
    icon: '🪪'
  },

  // === 货币 ===
  coin: {
    id: 'coin',
    name: '金币',
    category: 'currency',
    desc: '加玛帝国的通用流通货币。',
    icon: '🪙'
  }
};

export const ITEM_CATEGORY_LABELS = {
  consumable: '丹药灵液',
  material: '炼药灵材',
  scroll: '斗技卷轴',
  key: '信物与兵器'
};
