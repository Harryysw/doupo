import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 5：米特尔拍卖场 · 鉴宝内厅
 * 首次携筑基灵液踏入内厅时自动触发【黑袍鉴宝·雅妃交易】过场动画，
 * 过场结束后自动发放 300 金币与 2 瓶回春散，并开放两侧补给柜台。
 */
export function getWutanAuctionScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const boughtJade = storyManager ? storyManager.hasFlag('bought_jade') : false;

  const npcs = [
    {
      id: 'yafei_auction',
      name: '雅妃 (首席拍卖师)',
      avatar: '雅',
      avatarBg: '#e84118',
      color: '#e84118',
      x: 0,
      y: -210,
      promptText: '闲聊叙旧',
      dialogues: [
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          text: '【红唇微勾，美眸顾盼生辉】“黑袍弟弟，大厅两侧柜台已为您备好【回春散】与【洗骨护心玉】，带着充足补给再去萧家成人礼吧～”'
        }
      ]
    }
  ];

  if (isTraded) {
    npcs.push({
      id: 'auction_potion_shop',
      name: '丹药柜台 (80🪙购回春散)',
      avatar: '药',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: -240,
      y: 120,
      promptText: '花费80金币购买回春散',
      dialogues: []
    });

    npcs.push({
      id: 'auction_jade_shop',
      name: boughtJade ? '洗骨护心玉 (已佩戴)' : '宝物柜台 (150🪙购护心玉 +30血上限)',
      avatar: '玉',
      avatarBg: '#ffa502',
      color: boughtJade ? '#7f8fa6' : '#ffa502',
      x: 240,
      y: 120,
      promptText: boughtJade ? '已佩戴生效' : '花费150金币购买洗骨护心玉',
      dialogues: []
    });
  }

  return {
    id: 'wutan_auction',
    name: '米特尔拍卖场 · 鉴宝内厅',
    sceneTheme: 'auction',
    defaultSpawn: { x: -300, y: 0 },
    bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
    obstacles: [
      { x: -180, y: -100, width: 40, height: 40, color: '#c0392b' },
      { x: 180, y: -100, width: 40, height: 40, color: '#c0392b' },
      { x: 0, y: -140, width: 160, height: 40, color: '#d35400' }
    ],
    npcs,
    doors: [
      {
        id: 'door_back_street',
        name: '离开 · 返回乌坦城街道 ◀',
        x: -380,
        y: 0,
        radius: 30,
        targetScene: 'wutan_street',
        targetSpawn: { x: 380, y: 0 },
        isExitToWorldMap: false
      }
    ],
    props: [],
    spawns: [],
    // 首次步入鉴宝厅自动触发黑袍鉴宝过场动画
    onEnterCutscene: !isTraded ? {
      onCompleteAction: 'completeAuctionTrade',
      dialogues: [
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          focusPos: { x: 0, y: -200 },
          text: '【一袭大红旗袍迎面走来，笑靥如花】“欢迎光临米特尔拍卖场！这位黑袍先生，您拿出的这瓶碧绿药液，真有加速斗之气凝聚的神效？”'
        },
        {
          speaker: '谷尼大师',
          avatar: '尼',
          avatarBg: '#27ae60',
          focusPos: { x: 0, y: -180 },
          shake: 6,
          text: '【手持银针滴液验药，满面骇然】“天……药气凝而不散，纯度至少在九成五！这绝对是三品以上炼药大师的手笔！”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#2f3542',
          focusPos: { x: -240, y: 0 },
          text: '“小丫头，老夫初来乌坦城，换些金币与基础丹药花花，开个价吧。”'
        },
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          focusPos: { x: 0, y: -200 },
          text: '“先生说笑了！米特尔拍卖行当场以 300 金币高价收购，并奉上两瓶特制【回春散】结个善缘！大厅两侧柜台还为您备好了丹药与洗骨护心玉！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#ffa502',
          text: '【交易达成】获得【300金币】与【2瓶回春散】！按 [1] 键可快捷回血，也可先在两侧柜台消费强化，再前往【萧家演武台】！'
        }
      ]
    } : null
  };
}
