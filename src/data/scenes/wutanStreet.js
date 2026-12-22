import { StoryPhase } from '../../core/StoryManager.js';

export function getWutanStreetScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
  const streetIntroDone = storyManager ? storyManager.hasFlag('street_intro_done') : false;

  const npcs = [
    {
      id: 'passerby',
      name: '坊市茶摊老伯',
      avatar: '茶',
      avatarBg: '#7f8c8d',
      color: '#bdc3c7',
      x: -150,
      y: -150,
      promptText: '打听消息',
      dialogues: [
        {
          speaker: '茶摊老伯',
          avatar: '茶',
          avatarBg: '#7f8c8d',
          text: isDungeonCleared
            ? '“哎哟客官，听说昨夜加列别院火光冲天，那位不可一世的柳席大师竟离奇毙命，加列家族的药坊一夜之间全垮喽！”'
            : isTraded
              ? '“听说萧家成人礼大比在南边演武台正式开始了，不过加列家族靠着柳席炼的回春散，快把萧家坊市逼上绝路啦！”'
              : '“米特尔拍卖场就在街道东侧，首席拍卖师雅妃小姐亲自坐镇。街心那帮趾高气扬的就是加列奥和柳席大师，客官可别惹他们！”'
        }
      ]
    }
  ];

  // 加列暗牢未清前，加列奥与一品炼药师柳席正在街心嚣张炫耀回春散、打压萧家坊市
  if (!isDungeonCleared) {
    npcs.push(
      {
        id: 'jialieao_street',
        name: '加列奥',
        avatar: '奥',
        avatarBg: '#d35400',
        color: '#f39c12',
        x: 60,
        y: 20,
        promptText: '暗中观察',
        dialogues: [
          {
            speaker: '加列奥',
            avatar: '奥',
            avatarBg: '#d35400',
            text: '“哈哈哈！有柳席大师亲手炼制的【回春散】，萧家坊市不出半月便得关门大吉！等萧家垮了，那位萧薰儿小姐还不是乖乖落进本少爷手里？”'
          },
          {
            speaker: '萧炎(黑袍压低嗓音)',
            avatar: '炎',
            avatarBg: '#ff4757',
            text: '【黑袍之下指节捏得发白】“连薰儿都敢妄议……加列家族，你们已有取死之道。”'
          }
        ]
      },
      {
        id: 'liuxi_street',
        name: '柳席 (一品炼药师)',
        avatar: '柳',
        avatarBg: '#8e44ad',
        color: '#c56cf0',
        x: 135,
        y: 20,
        promptText: '打量炼药师',
        dialogues: [
          {
            speaker: '柳席',
            avatar: '柳',
            avatarBg: '#8e44ad',
            text: '“区区乌坦城小家族也敢与本大师争利？加列少爷放心，只要萧家那个紫裙小美人送到我别院，加列家的回春散要多少有多少！”'
          },
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: '“哼，区区一个靠低劣手法勉强入品的一品炼药师，也敢如此狂妄！炎儿，先去拍卖场办正事，待成人礼后，今夜便去加列别院收拾这厮！”'
          }
        ]
      }
    );
  }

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
    npcs,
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
          speaker: '加列奥',
          avatar: '奥',
          avatarBg: '#d35400',
          focusPos: { x: 95, y: 20 },
          text: '“都看好了！加列药坊新出炉的【回春散】半价酬宾！萧家坊市如今门可罗雀，不出十日便要彻底滚出乌坦城！”'
        },
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 135, y: 20 },
          text: '“呵呵，加列少爷别忘了答应本大师的事——等萧家一倒，那位倾国倾城的萧薰儿小姐，可得请到我的别院里好好叙旧啊……”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -280 },
          shake: 6,
          text: '【黑袍兜帽下双眸骤冷】“加列家竟请来一品炼药师抢断萧家坊市财路，还敢打薰儿的主意……！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 480, y: 0 },
          text: '“炎儿，沉住气，光天化日莫要暴露身份！先去东侧【米特尔拍卖场】将筑基灵液出手换足筹码，这笔账，我们夜里再去加列别院连本带利讨回来！”'
        }
      ]
    } : null
  };
}
