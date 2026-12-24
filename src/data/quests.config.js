import { StoryPhase } from '../core/StoryManager.js';

/**
 * 第一章（乌坦城篇）主线任务链与支线任务配置表
 * 统一字段规范：id, phase, title, location, desc, prerequisites, completionCondition, targetScene, rewards, canonTag, isRequired
 */
export const MainQuestSteps = [
  {
    id: 'mq_0',
    phase: StoryPhase.PHASE_0_PROLOGUE,
    title: '魔石测验 · 陨落的天才',
    location: '萧家广场',
    desc: '在萧家年度斗气测验中走上中央【漆黑测验魔石碑】，直面“斗之力，三段”与族人冷嘲热讽。',
    prerequisites: [],
    completionCondition: '与中央【漆黑测验魔石碑】交互完成测验',
    targetScene: 'xiao_plaza',
    rewards: ['解锁迎客正堂'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_1',
    phase: StoryPhase.PHASE_1_DIVORCE,
    title: '迎客正堂 · 血书休婚',
    location: '萧家迎客正堂',
    desc: '云岚宗纳兰嫣然登门强行退婚，步入北门迎客正堂捍卫萧家尊严，立下三年之约。',
    prerequisites: ['mq_0'],
    completionCondition: '在迎客正堂完成退婚剧情与血书立约',
    targetScene: 'xiao_hall',
    rewards: ['血指休书', '解锁萧家后山'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_2',
    phase: StoryPhase.PHASE_2_POST_DIVORCE,
    title: '萧家后山 · 药老苏醒拜师',
    location: '萧家后山幽谷',
    desc: '退婚后独自前往后山宣泄不甘，古戒中沉睡的药老苏醒并揭开三年斗气消失真相，正式拜师学艺。',
    prerequisites: ['mq_1'],
    completionCondition: '触发后山药老苏醒过场并完成拜师',
    targetScene: 'xiao_mountain',
    rewards: ['解锁瀑布隐秘溶洞', '解锁乌坦城坊市'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_3',
    phase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
    title: '筹资购药 · 首炼筑基灵液',
    location: '后山 / 乌坦坊市 / 瀑布溶洞',
    desc: '先在后山向萧薰儿筹措 100 金币，赴乌坦城坊市【百草药材铺】花 80 金币买齐紫叶兰草、洗髓花与一阶木系魔核，再返回瀑布溶洞由药老祭出骨灵冷火亲炼【筑基灵液】。',
    prerequisites: ['mq_2'],
    completionCondition: '借得资金 → 买齐三味筑基灵材 → 溶洞炼成筑基灵液',
    targetScene: 'xiao_cave',
    rewards: ['筑基灵液×2', '经脉重铸晋升斗之气五段', '解锁米特尔拍卖行'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_4',
    phase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
    title: '乌坦坊市 · 淘黑铁片与米特尔拍卖',
    location: '乌坦坊市 / 米特尔拍卖场',
    desc: '浸泡筑基灵液并按 [G] 打坐冲击七段；可在坊市地摊 20 金币淘【神秘黑铁片】参悟玄阶低级【吸掌/吹火掌】，随后赴米特尔拍卖场寄拍灵液大赚金币。',
    prerequisites: ['mq_3'],
    completionCondition: '在米特尔拍卖行完成筑基灵液寄拍交割',
    targetScene: 'wutan_auction',
    rewards: ['300金币', '米特尔贵宾卡(8折)', '回春散×2', '凝神露×1', '解锁萧家演武台'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_5',
    phase: StoryPhase.PHASE_5_MARKET_TRADED,
    title: '成人大比 · 力挫增气散萧宁',
    location: '萧家演武场',
    desc: '步入萧家成人礼演武台，验真修为并在 1v1 擂台对决中识破偷服【增气散】的萧宁，抓住其药力反噬破绽一举取胜，震动全族。',
    prerequisites: ['mq_4'],
    completionCondition: '在萧家演武台击败萧宁',
    targetScene: 'xiao_arena',
    rewards: ['筑基灵液×1', '晋升斗之气八段', '+120修为', '解锁加列别院'],
    canonTag: 'CANON',
    isRequired: true
  },
  {
    id: 'mq_6',
    phase: StoryPhase.PHASE_6_ARENA_VICTORY,
    title: '聚气突破 · 商战反击与暗夜斩柳席',
    location: '瀑布溶洞 / 乌坦坊市 / 加列别院',
    desc: '苦修至斗之气九段回溶洞请药老亲炼四品【聚气散】晋升一星斗者，择定《焚诀》、获赠【玄重尺】与【八极崩】并觉醒【斗气凡火】；随后炼制【凝血散】击垮加列药坊，趁夜潜入加列别院斩杀柳席，见证凌影震慑加列毕。',
    prerequisites: ['mq_5'],
    completionCondition: '在加列别院击败一品炼药师柳席',
    targetScene: 'jialie_dungeon',
    rewards: ['解锁迦南学院招生点'],
    canonTag: 'ADAPTATION',
    isRequired: true
  },
  {
    id: 'mq_7',
    phase: StoryPhase.PHASE_7_DUNGEON_CLEARED,
    title: '迦南招生 · 破水幕考校与出城历练',
    location: '迦南学院招生点',
    desc: '以一星斗者之姿参加迦南学院招生考核，击破若琳导师水幕赢得一年历练假期与录取玉牌，告别萧战与薰儿后背负玄重尺出城前往魔兽山脉。',
    prerequisites: ['mq_6'],
    completionCondition: '通过若琳导师破水幕考校',
    targetScene: 'canaan_exam',
    rewards: ['迦南录取玉牌', '第一章通关结算'],
    canonTag: 'ADAPTATION',
    isRequired: true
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
  const xiaoyuBathDone = sm.hasFlag('xiaoyu_bath_done');
  const xiaoyuGiftReceived = sm.hasFlag('xiaoyu_gift_received');
  const xiaoyuSteps = (xiaoyuBathDone ? 1 : 0) + (xiaoyuGiftReceived ? 1 : 0);

  return [
    {
      id: 'sq_bonds',
      title: '萧家群像 · 人情冷暖',
      location: '萧家广场 / 后山',
      desc: '在广场与表妹【萧媚】及【萧薰儿】交谈，体会家族中的世态炎凉与不离不弃。',
      progressText: `${sq1Count} / 2`,
      completed: sq1Count >= 2,
      rewardText: '解锁对话分支与人物羁绊',
      canonTag: 'CANON'
    },
    {
      id: 'sq_iron_plate',
      title: '坊市捡漏 · 神秘黑铁片',
      location: '乌坦坊市街道',
      desc: '在乌坦坊市古玩地摊花费 20 金币买下生锈黑铁片，参悟玄阶低级【吸掌】与配对斗技【吹火掌】。',
      progressText: boughtIronPlate ? '已购得黑铁片' : `当前金币 ${inv ? inv.coins : 0} / 20`,
      completed: boughtIronPlate,
      rewardText: '开启 [Q]吸掌 与 [R]吹火掌 灵台参悟',
      canonTag: 'CANON'
    },
    {
      id: 'sq_fenjue',
      title: '命运抉择 · 转修《焚诀》',
      location: '瀑布隐秘溶洞',
      desc: '斗之气九段时请药老亲炼【聚气散】突破一星斗者，在地阶功法与《焚诀》之间做出抉择。',
      progressText: fenjueChosen ? '已修《焚诀》' : '待晋升一星斗者',
      completed: fenjueChosen,
      rewardText: '获赠【玄重尺】+【八极崩】+【斗气凡火】',
      canonTag: 'CANON'
    },
    {
      id: 'sq_ningxue',
      title: '乌坦商战 · 凝血散反击战',
      location: '炼药炉 / 乌坦坊市',
      desc: '晋升一星斗者觉醒斗气凡火后，在炼药炉 [L] 亲手炼制【凝血散】并交付萧家坊市药铺管事。',
      progressText: ningxueDelivered ? '萧家坊市大捷' : '待炼制并交付凝血散',
      completed: ningxueDelivered,
      rewardText: '+120 金币，彻底击垮加列药坊并逆转全城风评',
      canonTag: 'CANON'
    },
    {
      id: 'sq_perfect_alchemy',
      title: '药鼎淬火 · 九成九极品',
      location: '炼药炉 [L]',
      desc: '觉醒斗气凡火后，在药鼎控火萃取中保持极低焦糊，炼出极品九成九丹药。',
      progressText: perfectAlchemy ? '已达成' : '待觉醒斗气凡火后挑战',
      completed: perfectAlchemy,
      rewardText: '+1 瓶回春散 · 灵魂上限 +10',
      canonTag: 'ORIGINAL'
    },
    {
      id: 'sq_xiaoyu',
      title: '欢喜冤家 · 表姐的浴房秘密',
      location: '萧家广场内院 / 迦南招生点',
      desc: '炼成筑基灵液归来后，在萧家广场东北角偏房触发萧玉误闯浴房剧情，并于迦南学院招生点再续互动收下紫纹香囊。',
      progressText: xiaoyuGiftReceived ? '2 / 2 已圆满' : `${xiaoyuSteps} / 2`,
      completed: xiaoyuBathDone && xiaoyuGiftReceived,
      rewardText: '获赠【萧玉紫纹香囊】(气血+15/灵魂+10) + 回春散×1',
      canonTag: 'CANON'
    }
  ];
}
