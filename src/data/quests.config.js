import { StoryPhase } from '../core/StoryManager.js';

/**
 * 第一关主线任务链与支线任务配置表
 */
export const MainQuestSteps = [
  {
    id: 'mq_0',
    phase: StoryPhase.PHASE_0_PROLOGUE,
    title: '魔石测验 · 陨落的天才',
    location: '萧家广场',
    desc: '在萧家年度斗气测验中走上中央【漆黑测验魔石碑】，面对族人的冷嘲热讽。'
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
    desc: '退婚后独自前往后山宣泄不甘，揭开三年斗气消失真相，正式拜药老为师并获传【筑基灵液】丹方。'
  },
  {
    id: 'mq_3',
    phase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
    title: '瀑布溶洞 · 控火筑基',
    location: '瀑布隐秘溶洞',
    desc: '旁观药老祭出异火【骨灵冷火】首炼【筑基灵液】，初窥【吸掌】【八极崩】，并可在纳戒浸泡灵液、后山打坐 [G] 与练桩提升斗技熟练度冲击七段。'
  },
  {
    id: 'mq_4',
    phase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
    title: '乌坦坊市 · 商战暗流与鉴宝',
    location: '乌坦坊市 / 米特尔拍卖场',
    desc: '目睹加列奥与一品炼药师柳席打压萧家坊市，披上黑袍前往米特尔拍卖场将筑基灵液交由雅妃与谷尼大师鉴定出手。'
  },
  {
    id: 'mq_5',
    phase: StoryPhase.PHASE_5_MARKET_TRADED,
    title: '成人大比 · 震动全族',
    location: '萧家演武场',
    desc: '在演武台魔石碑前验真修为，1v1 正面击溃嗑药的萧宁并习得【吹火掌】，随后回后山苦修冲刺九段备战夜袭。'
  },
  {
    id: 'mq_6',
    phase: StoryPhase.PHASE_6_ARENA_VICTORY,
    title: '暗夜突袭 · 斩柳席与斗皇现身',
    location: '加列别院仓库',
    desc: '夜探加列别院暗杀一品炼药师柳席，见证古族斗皇凌影现身震慑加列毕，随后正面斩杀一星斗师加列怒夺取聚气散晋升斗者！'
  },
  {
    id: 'mq_7',
    phase: StoryPhase.PHASE_7_DUNGEON_CLEARED,
    title: '迦南招生 · 切磋导师与出城历练',
    location: '迦南学院招生点',
    desc: '以一星斗者之姿通过迦南学院考核，与若琳导师切磋赢得一年假期与录取玉牌，告别萧战与薰儿后出城前往魔兽山脉！'
  }
];

/**
 * 第一关可实时追踪的支线任务列表
 */
export function evaluateSideQuests(storyManager, inventorySystem) {
  const sm = storyManager;
  const inv = inventorySystem;

  // 支线 1：人情冷暖（与广场的萧薰儿和萧媚交谈）
  const talkedXuner = sm.hasFlag('talked_xuner');
  const talkedXiaomei = sm.hasFlag('talked_xiaomei');
  const sq1Count = (talkedXuner ? 1 : 0) + (talkedXiaomei ? 1 : 0);

  // 支线 2：搜刮物资（打破后山与坊市中的 4 个补给木箱）
  const brokenCount = sm.brokenProps ? sm.brokenProps.size : 0;

  // 支线 3：完美控火（零焦糊炼制极品九成九筑基灵液）
  const perfectAlchemy = sm.hasFlag('perfect_alchemy');

  // 支线 4：米特尔扫货（在拍卖场批量采购炼药灵草）
  const boughtHerbs = sm.hasFlag('bought_herbs');

  return [
    {
      id: 'sq_bonds',
      title: '萧家群像 · 人情冷暖',
      location: '萧家广场 / 后山',
      desc: '在广场与表妹【萧媚】及【萧薰儿】交谈，体会家族中的世态炎凉与不离不弃。',
      progressText: `${sq1Count} / 2`,
      completed: sq1Count >= 2,
      rewardText: '解锁完整人物羁绊印象'
    },
    {
      id: 'sq_crates',
      title: '暗角寻宝 · 搜刮物资',
      location: '后山 / 坊市 / 暗牢',
      desc: '使用攻击击碎散落在地图角落的补给木箱，收集金币与救命回春散。',
      progressText: `${Math.min(brokenCount, 4)} / 4`,
      completed: brokenCount >= 4,
      rewardText: '累计金币与回春散补给'
    },
    {
      id: 'sq_perfect_alchemy',
      title: '药鼎淬火 · 九成九极品',
      location: '瀑布隐秘溶洞',
      desc: '在药鼎控火萃取过程中保持焦糊值极低，一次炼出极品九成九【筑基灵液】。',
      progressText: perfectAlchemy ? '已达成' : (sm.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) ? '可在炼药页重温挑战' : '待解锁溶洞'),
      completed: perfectAlchemy,
      rewardText: '额外获赠 +1 瓶回春散'
    },
    {
      id: 'sq_herbs',
      title: '备足灵材 · 扫货拍卖场',
      location: '米特尔拍卖场',
      desc: '售出筑基灵液后，在米特尔拍卖场药材柜台花费 60 金币批量采购【紫叶兰草×2、洗髓花×1】。',
      progressText: boughtHerbs ? '已采购充足药材' : `当前金币 ${inv ? inv.coins : 0} / 60`,
      completed: boughtHerbs,
      rewardText: '储备充足炼药灵草，随时可重温控火'
    },
    {
      id: 'sq_liuxi',
      title: '暗夜除害 · 斩杀一品炼药师柳席',
      location: '加列别院仓库',
      desc: '夜袭加列家族别院，将助纣为虐、妄议薰儿的一品炼药师【柳席】当场斩杀。',
      progressText: sm.hasFlag('liuxi_slain') ? '已伏诛' : '待潜入加列别院',
      completed: sm.hasFlag('liuxi_slain'),
      rewardText: '缴获 +100 金币并彻底瓦解加列药坊'
    },
    {
      id: 'sq_xiaoyu',
      title: '欢喜冤家 · 表姐的别扭叮嘱',
      location: '迦南学院招生点',
      desc: '在招生校场主动找表姐【萧玉】私下交谈，触发经典的浴桶误会与傲娇告别互动。',
      progressText: sm.hasFlag('talked_xiaoyu') ? '已触发' : '待前往迦南招生点',
      completed: sm.hasFlag('talked_xiaoyu'),
      rewardText: '解锁萧玉专属暧昧互动剧情'
    }
  ];
}
