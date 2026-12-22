import { StoryPhase } from '../core/StoryManager.js';

/**
 * 炼药体系：丹方图鉴与异火进化配置
 */
export const AlchemyRecipesConfig = [
  {
    id: 'zhuji_liquid',
    name: '筑基灵液',
    grade: '二品灵液（药老秘传）',
    unlockPhase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
    ingredients: '紫叶兰草 + 洗髓花 + 一阶木系魔核 ×1',
    effect: '洗经伐髓，令斗之气阶段修行者修为暴涨，直接突破至【斗之气七段】。',
    fireTip: '维持火焰在 45% ~ 70% 绿色温区约 4 秒，避免过热焦糊。'
  },
  {
    id: 'huichun_powder',
    name: '回春散',
    grade: '一品疗伤药',
    unlockPhase: StoryPhase.PHASE_0_PROLOGUE,
    ingredients: '凝血草 ×1 + 活气花 ×1（当前可在拍卖场 80 金币直接购得）',
    effect: '激战中按快捷栏服用，瞬间恢复 45 点气血值（冷却 8 秒）。',
    fireTip: '一品基础丹药，火候要求温和，乌坦城坊市常见急救散剂。'
  },
  {
    id: 'juqi_powder',
    name: '聚气散',
    grade: '四品丹药',
    unlockPhase: StoryPhase.PHASE_6_ARENA_VICTORY,
    ingredients: '墨叶莲 ×1 + 蛇涎果 ×1 + 聚灵草 ×1（第一关由加列怒怀中缴获）',
    effect: '斗之气九段巅峰服用，百分百凝聚体内晶体气旋，晋升【一星斗者】！',
    fireTip: '四品高阶丹药，需极强灵魂力量控制火候（第一关直接缴获成品）。'
  },
  {
    id: 'sanwen_pill',
    name: '三纹青灵丹',
    grade: '四品巅峰丹药（后续篇章）',
    unlockPhase: 99,
    ingredients: '火灵芝 + 雪莲子 + 青冥果（塔戈尔沙漠/帝都篇解锁）',
    effect: '大斗师服用可凭空提升三星修为，是冲击斗灵境界的绝世奇丹。',
    fireTip: '需借助异火【青莲地心火】方能成丹三纹。'
  }
];

export const FlamesConfig = [
  {
    id: 'yellow_flame',
    name: '斗气凡火（淡黄）',
    stage: '乌坦城篇（当前已掌握）',
    unlocked: true,
    color: '#ffa502',
    desc: '木属性中夹杂一丝火属性催生出的基础斗气火焰，温区宽容、适合入门控火。'
  },
  {
    id: 'purple_flame',
    name: '伴生紫晶火',
    stage: '魔兽山脉篇（敬请期待）',
    unlocked: false,
    color: '#9b59b6',
    desc: '六阶魔兽紫晶翼狮王伴生兽火，升温极快，威能远超凡火。'
  },
  {
    id: 'green_lotus_flame',
    name: '青莲地心火（异火榜第十九）',
    stage: '塔戈尔沙漠篇（敬请期待）',
    unlocked: false,
    color: '#2ed573',
    desc: '生于大地深处岩浆之中的天地奇火，吞噬后可令《焚诀》进化！'
  }
];
