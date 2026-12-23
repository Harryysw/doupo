import { StoryPhase } from '../core/StoryManager.js';

/**
 * 第一关主线任务链与支线任务配置表（全原著闭环）
 */
export const MainQuestSteps = [
  {
    id: 'mq_0',
    phase: StoryPhase.PHASE_0_PROLOGUE,
    title: '魔石测验 · 陨落的天才',
    location: '萧家广场',
    desc: '在萧家年度斗气测验中走上中央【漆黑测验魔石碑】，直面“斗之力，三段”与族人冷嘲热讽。'
  },
  {
    id: 'mq_1',
    phase: StoryPhase.PHASE_1_DIVORCE,
    title: '迎客正堂 · 血书休婚',
    location: '萧家迎客正堂',
    desc: '云岚宗纳兰嫣然登门强行退婚，步入北门迎客正堂捍卫萧家尊严，立下三年之约。'
  },
  {
    id: 'mq_2',
    phase: StoryPhase.PHASE_2_POST_DIVORCE,
    title: '萧家后山 · 药老苏醒拜师',
    location: '萧家后山幽谷',
    desc: '退婚后独自前往后山宣泄不甘，药老苏醒揭开三年真相；可向薰儿借百枚金币购药后步入瀑布溶洞。'
  },
  {
    id: 'mq_3',
    phase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
    title: '瀑布溶洞 · 药老首炼筑基灵液',
    location: '瀑布隐秘溶洞',
    desc: '旁观药老祭出异火【骨灵冷火】亲炼【筑基灵液】，浸泡灵液并打坐 [G] 连续突破至斗之气七段。'
  },
  {
    id: 'mq_4',
    phase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
    title: '乌坦坊市 · 淘黑铁片与米特尔拍卖',
    location: '乌坦坊市 / 米特尔拍卖场',
    desc: '在地摊 20 金币淘【神秘黑铁片】领悟玄阶低级【吸掌】与【吹火掌】，并在米特尔拍卖场见证萧战四万金币竞拍与抬价坑加列毕。'
  },
  {
    id: 'mq_5',
    phase: StoryPhase.PHASE_5_MARKET_TRADED,
    title: '成人大比 · 破增气散与抉择《焚诀》',
    location: '萧家演武场 / 瀑布溶洞',
    desc: '在演武台 1v1 击溃偷服【增气散】的萧宁；随后苦修至九段回溶洞请药老亲炼四品【聚气散】晋升一星斗者，择定《焚诀》、获赠【玄重尺】与【八极崩】并觉醒【斗气凡火】。'
  },
  {
    id: 'mq_6',
    phase: StoryPhase.PHASE_6_ARENA_VICTORY,
    title: '凝血散商战 · 暗夜斩柳席',
    location: '乌坦坊市 / 加列别院',
    desc: '亲手炼制【凝血散】交予萧家药铺击垮加列药坊，趁夜潜入加列别院 1v1 暗杀一品炼药师柳席，见证古族斗皇凌影现身震慑加列毕！'
  },
  {
    id: 'mq_7',
    phase: StoryPhase.PHASE_7_DUNGEON_CLEARED,
    title: '迦南招生 · 破水幕考校与出城历练',
    location: '迦南学院招生点',
    desc: '以一星斗者之姿通过迦南学院考核，击破若琳导师水幕赢得一年假期与录取玉牌，告别萧战与薰儿后背负玄重尺出城前往魔兽山脉！'
  }
];

/**
 * 第一关可实时追踪的支线任务列表
 */
export function evaluateSideQuests(storyManager, inventorySystem) {
  const sm = storyManager;
  const inv = inventorySystem;

  const talkedXuner = sm.hasFlag('talked_xuner');
  const talkedXiaomei = sm.hasFlag('talked_xiaomei');
  const sq1Count = (talkedXuner ? 1 : 0) + (talkedXiaomei ? 1 : 0);

  const boughtIronPlate = sm.hasFlag('bought_iron_plate');
  const ningxueDelivered = sm.hasFlag('ningxue_delivered');
  const fenjueChosen = sm.hasFlag('fenjue_chosen');
  const perfectAlchemy = sm.hasFlag('perfect_alchemy');

  return [
    {
      id: 'sq_bonds',
      title: '萧家群像 · 人情冷暖',
      location: '萧家广场 / 后山',
      desc: '在广场与表妹【萧媚】及【萧薰儿】交谈，体会家族中的世态炎凉与不离不弃。',
      progressText: `${sq1Count} / 2`,
      completed: sq1Count >= 2,
      rewardText: '解锁对话分支与人物羁绊'
    },
    {
      id: 'sq_iron_plate',
      title: '坊市捡漏 · 神秘黑铁片',
      location: '乌坦坊市街道',
      desc: '在乌坦坊市古玩地摊花费 20 金币买下生锈黑铁片，领悟玄阶低级【吸掌】与配对斗技【吹火掌】。',
      progressText: boughtIronPlate ? '已领悟吸吐对冲' : `当前金币 ${inv ? inv.coins : 0} / 20`,
      completed: boughtIronPlate,
      rewardText: '解锁 [Q]吸掌 + [R]吹火掌 组合技'
    },
    {
      id: 'sq_fenjue',
      title: '命运抉择 · 转修《焚诀》',
      location: '瀑布隐秘溶洞',
      desc: '斗之气九段时请药老亲炼【聚气散】突破一星斗者，在地阶功法与《焚诀》之间做出抉择。',
      progressText: fenjueChosen ? '已修《焚诀》' : '待晋升一星斗者',
      completed: fenjueChosen,
      rewardText: '获赠【玄重尺】+【八极崩】+【斗气凡火】'
    },
    {
      id: 'sq_ningxue',
      title: '乌坦商战 · 凝血散反击战',
      location: '炼药炉 / 乌坦坊市',
      desc: '晋升一星斗者觉醒斗气凡火后，在炼药炉 [L] 亲手炼制【凝血散】并交付萧家坊市药铺管事。',
      progressText: ningxueDelivered ? '萧家坊市大捷' : '待炼制并交付凝血散',
      completed: ningxueDelivered,
      rewardText: '+120 金币，彻底击垮加列药坊并逆转全城风评'
    },
    {
      id: 'sq_perfect_alchemy',
      title: '药鼎淬火 · 九成九极品',
      location: '炼药炉 [L]',
      desc: '觉醒斗气凡火后，在药鼎控火萃取中保持零焦糊，炼出极品九成九丹药。',
      progressText: perfectAlchemy ? '已达成' : '待觉醒斗气凡火后挑战',
      completed: perfectAlchemy,
      rewardText: '+1 瓶回春散 · 灵魂上限 +10'
    },
    {
      id: 'sq_xiaoyu',
      title: '欢喜冤家 · 表姐的浴桶秘密',
      location: '迦南学院招生点',
      desc: '在招生校场主动找表姐【萧玉】私下交谈，做出回应触发专属傲娇互动剧情。',
      progressText: sm.hasFlag('talked_xiaoyu') ? '已触发' : '待前往迦南招生点',
      completed: sm.hasFlag('talked_xiaoyu'),
      rewardText: '解锁萧玉专属羁绊互动'
    }
  ];
}
