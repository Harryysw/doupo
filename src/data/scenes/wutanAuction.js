import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 5：米特尔拍卖场 · 鉴宝内厅
 * 还原原著：黑袍萧炎委托谷尼大师鉴定筑基灵液后，雅妃奉上金币与米特尔贵宾卡结交；
 * 随后开放两侧药材采购柜台，供萧炎批量采买【紫叶兰草 / 洗髓花】等炼药辅材，而非虚构法宝。
 */
export function getWutanAuctionScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const boughtHerbs = storyManager ? storyManager.hasFlag('bought_herbs') : false;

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
          text: isTraded
            ? '【红唇微勾，美眸顾盼生辉】“先生持我米特尔贵宾卡，大厅两侧药材柜台随时为您留着上等【紫叶兰草】【洗髓花】与炼药辅材，尽管挑选便是～”'
            : '“先生若是身揣珍稀药液，不妨先请谷尼大师掌眼鉴定。”'
        }
      ]
    }
  ];

  if (isTraded) {
    npcs.push({
      id: 'auction_herb_pack',
      name: boughtHerbs ? '基础灵草柜台 (60🪙续购药材)' : '基础灵草柜台 (60🪙购紫叶兰草×2、洗髓花×1)',
      avatar: '草',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: -240,
      y: 120,
      promptText: '花费60金币采购炼制筑基灵液药材',
      dialogues: []
    });

    npcs.push({
      id: 'auction_medicine_pack',
      name: '辅药与散剂柜台 (80🪙购回春散与辅药)',
      avatar: '药',
      avatarBg: '#ffa502',
      color: '#ffa502',
      x: 240,
      y: 120,
      promptText: '花费80金币购入回春散及疗伤辅药',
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
          text: '【一袭大红旗袍迎面走来，笑靥如花】“欢迎光临米特尔拍卖场！这位黑袍先生，您拿出的这瓶碧绿药液，真有加快斗之气凝聚的神效？”'
        },
        {
          speaker: '谷尼大师',
          avatar: '尼',
          avatarBg: '#27ae60',
          focusPos: { x: 0, y: -180 },
          shake: 6,
          text: '【手持银针滴液验药，满面骇然】“天……药气凝而不散，纯度极高，竟无半分杂质！这绝非乌坦城寻常一品炼药师所能炼出！”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#2f3542',
          focusPos: { x: -240, y: 0 },
          text: '“老夫路过乌坦城，想寄拍换些金币，再顺带采买大批【紫叶兰草】【洗髓花】与炼药辅材。姑娘若能办妥，以后少不了照顾你们生意。”'
        },
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          focusPos: { x: 0, y: -200 },
          text: '“先生爽快！谷尼大师已估定药液价值，我米特尔拍卖行先预付【300金币】并赠您一张【贵宾卡】结个善缘。大厅两侧柜台已备好成批灵草与回春散辅药，先生随时可扫货带走！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#ffa502',
          text: '【交易达成】获得【300金币】【米特尔贵宾卡】与【2瓶回春散】！可在两侧柜台大量采购药材后，前往【萧家演武台】！'
        }
      ]
    } : null
  };
}
