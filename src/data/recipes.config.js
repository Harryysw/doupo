import { StoryPhase } from '../core/StoryManager.js';

/**
 * 炼药体系：丹方图鉴与异火进化配置（严格贴合原著：晋升一星斗者后方能催动斗气凡火自主炼药）
 */
export const AlchemyRecipesConfig = [
  {
    id: 'zhuji_liquid',
    name: '筑基灵液',
    grade: '低阶灵液（药老秘传）',
    unlockPhase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
    ingredients: '紫叶兰草 ×2 + 洗髓花 ×1 + 一阶木系魔核 ×1',
    effect: '洗经伐髓，浸泡后立增 +120 斗气修为并使打坐吐纳效率翻倍（首炉由药老以骨灵冷火亲炼）。',
    fireTip: '维持火焰在 45% ~ 70% 绿色温区约 4 秒，避免过热焦糊。'
  },
  {
    id: 'ningxue_powder',
    name: '凝血散',
    grade: '一品强效疗伤药（商战王牌）',
    unlockPhase: StoryPhase.PHASE_6_ARENA_VICTORY,
    ingredients: '紫叶兰草 ×1 + 洗髓花 ×1（成为斗者觉醒凡火后亲手炼制）',
    effect: '药效远超加列家【回春散】，恢复 70 点气血并治愈暗伤；交付萧家坊市可一举反杀加列家市场！',
    fireTip: '以木中带火之凡火温和提纯，稳控温区即可成散。'
  },
  {
    id: 'juqi_powder',
    name: '聚气散',
    grade: '四品丹药',
    unlockPhase: StoryPhase.PHASE_6_ARENA_VICTORY,
    ingredients: '墨叶莲 ×1 + 蛇涎果 ×1 + 聚灵草 ×1（斗之气九段时由药老亲炼赐予）',
    effect: '斗之气九段巅峰服用，百分百凝聚体内晶体气旋，晋升【一星斗者】！',
    fireTip: '四品高阶丹药，第一关由药老亲自出手炼制成品。'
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
    stage: '晋升一星斗者后觉醒',
    requireRealm: 'douzhe_1',
    color: '#ffa502',
    desc: '凝聚斗之气旋成为斗者后，木属性中夹杂的一丝火属性方能催生出基础斗气火焰，从此正式踏入炼药师之门。'
  },
  {
    id: 'purple_flame',
    name: '伴生紫晶火',
    stage: '魔兽山脉篇（敬请期待）',
    requireRealm: 'locked',
    color: '#9b59b6',
    desc: '六阶魔兽紫晶翼狮王伴生兽火，升温极快，威能远超凡火。'
  },
  {
    id: 'green_lotus_flame',
    name: '青莲地心火（异火榜第十九）',
    stage: '塔戈尔沙漠篇（敬请期待）',
    requireRealm: 'locked',
    color: '#2ed573',
    desc: '生于大地深处岩浆之中的天地奇火，吞噬后可令《焚诀》进化为玄阶中级！'
  }
];
