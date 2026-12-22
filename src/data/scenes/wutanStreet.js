import { StoryPhase } from '../../core/StoryManager.js';

export function getWutanStreetScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const streetIntroDone = storyManager ? storyManager.hasFlag('street_intro_done') : false;

  return {
    id: 'wutan_street',
    name: '乌坦城 · 喧嚣坊市街道',
    sceneTheme: 'nightMarket',
    defaultSpawn: { x: 0, y: -280 },
    bounds: { minX: -600, maxX: 600, minY: -450, maxY: 450 },
    obstacles: [
      { x: -260, y: -160, width: 140, height: 45, color: '#353b48' },
      { x: 260, y: -160, width: 140, height: 45, color: '#353b48' },
      { x: -260, y: 160, width: 140, height: 45, color: '#353b48' },
      { x: 260, y: 160, width: 140, height: 45, color: '#353b48' }
    ],
    npcs: [
      {
        id: 'passerby',
        name: '坊市茶摊老伯',
        avatar: '茶',
        avatarBg: '#7f8c8d',
        color: '#bdc3c7',
        x: -120,
        y: -140,
        promptText: '打听消息',
        dialogues: [
          {
            speaker: '茶摊老伯',
            avatar: '茶',
            avatarBg: '#7f8c8d',
            text: isTraded
              ? '“听说萧家成人礼大比在南边演武台正式开始了，全城各大家族都前去观礼呢！”'
              : '“米特尔拍卖场就在街道东侧，首席拍卖师雅妃小姐亲自坐镇，客官若是身揣宝药，速去碰碰运气吧！”'
          }
        ]
      }
    ],
    props: [
      { propType: 'crate', dropItem: 'coin', x: -420, y: -40 },
      { propType: 'crate', dropItem: 'potion_hp', x: 420, y: -40 }
    ],
    doors: [
      {
        id: 'door_to_map_north',
        name: '走向城门 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -400,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_auction',
        name: '推门 · 步入米特尔拍卖行内厅 ▶',
        x: 480,
        y: 0,
        radius: 32,
        targetScene: 'wutan_auction',
        targetSpawn: { x: -300, y: 0 },
        isExitToWorldMap: false
      },
      {
        id: 'door_to_arena',
        name: '南下 · 前往萧家成人大比演武台 ▶',
        x: 0,
        y: 400,
        radius: 32,
        targetScene: 'xiao_arena',
        targetSpawn: { x: 0, y: 240 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_5_MARKET_TRADED,
        lockedReason: '家族成人礼大比在即，请先到东侧米特尔拍卖行将灵液换取金币与救命丹药！'
      }
    ],
    spawns: [],
    onEnterCutscene: !isTraded && !streetIntroDone ? {
      onCompleteAction: 'markStreetIntro',
      dialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 480, y: 0 },
          text: '“炎儿，裹紧黑袍收敛气息！东边那座大门便是【米特尔拍卖场】，速去将筑基灵液出手换取金币与实战丹药！”'
        }
      ]
    } : null
  };
}
