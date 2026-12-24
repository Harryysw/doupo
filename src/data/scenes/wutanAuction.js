import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 5：米特尔拍卖场 · 鉴宝内厅
 * 还原原著三大名场面：
 * 1) 谷尼大师验药震骇，雅妃奉上米特尔贵宾卡
 * 2) 拍卖大厅：萧战四万金币拍下儿子寄拍的筑基灵液、并抬价坑加列毕高价拍下《风卷决》
 * 3) 薰儿亮出黑金卡替萧炎撑腰，气煞大长老与加列毕
 */
export function getWutanAuctionScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const isArenaWon = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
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
      ambientBubble: isTraded ? '先生贵宾卡全场八折哦～' : '欢迎光临米特尔拍卖场～',
      dialogues: [
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          text: isDungeonCleared
            ? '【红唇轻挑，美眸流光溢彩】“柳席一夜暴毙、加列药坊彻底垮台，乌坦城的风向彻底变了呢～先生日后若去了迦南学院或魔兽山脉，可别忘了回米特尔拍卖场看看姐姐哦。”'
            : isArenaWon
              ? '【掩唇轻笑，眼波流转】“萧家成人礼上姐姐可看得分明呢～黑袍先生如今名动全城，两侧药材与丹药柜台依然为您留着八折贵宾价哦。”'
              : isTraded
                ? '【红唇微勾，美眸顾盼生辉】“方才大厅里萧战族长花四万金币拍下筑基灵液、又把加列毕坑得脸色铁青，真是精彩呢～先生持我米特尔贵宾卡，两侧药材柜台随时八折为您留货！”'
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
      promptText: '采购紫叶兰草、洗髓花与一阶木系魔核',
      dialogues: []
    });

    npcs.push({
      id: 'auction_medicine_pack',
      name: '辅药与散剂柜台 (80🪙购回春散与凝神露)',
      avatar: '药',
      avatarBg: '#ffa502',
      color: '#ffa502',
      x: 240,
      y: 120,
      promptText: '购入回春散×2 与 凝神露×1',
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
    onEnterCutscene: !isTraded ? {
      onCompleteAction: 'completeAuctionTrade',
      dialogues: [
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          focusPos: { x: 0, y: -200 },
          text: '【一袭大红旗袍迎面走来，笑靥如花】“欢迎光临米特尔拍卖场！这位黑袍先生，您寄拍的碧绿药液，真有加快斗之气凝聚的神效？”'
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
          speaker: '旁白',
          avatar: '引',
          avatarBg: '#2c3e50',
          text: '【半个时辰后，前厅拍卖场座无虚席。当那瓶碧绿的【筑基灵液】亮相高台，萧家与加列家瞬间展开惨烈竞价！】'
        },
        {
          speaker: '萧战',
          avatar: '战',
          avatarBg: '#eb4d4b',
          shake: 6,
          text: '【咬牙举牌，声音铿锵】“四万金币！这瓶筑基灵液我萧家要定了——不管花多少钱，我都要替炎儿买回来！”【紧接着在下一件玄阶功法《风卷决》竞拍时，萧战故意层层抬价，硬生生坑得加列毕以天价买单、肉痛得脸色发黑！】'
        },
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '【见大长老在旁冷言讥讽萧战偏袒废物，薰儿从容亮出一枚流光金卡，声音清冷】“若家族账房手头紧，这笔金币由薰儿出便是——萧炎哥哥配得上最好的修炼资源。”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#2f3542',
          focusPos: { x: -240, y: 0 },
          text: '【隔着屏风望见父亲的白发与薰儿的维护，黑袍下的拳头微微发烫】“父亲，薰儿……我绝不会辜负你们这份心意！”'
        },
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          focusPos: { x: 0, y: -200 },
          text: '“先生好手笔！拍卖大获成功，扣除手续费后先为您结算随身盘缠【300金币】并奉上【米特尔贵宾卡(8折)】。两侧柜台备齐了灵草与丹药，先生随时可扫货带走！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#ffa502',
          text: '【拍卖大捷】获得【300金币】【米特尔贵宾卡(8折)】【2瓶回春散】【1瓶凝神露】！可在两侧柜台采购药材，再去街道淘黑铁片悟【吸掌/吹火掌】，备战成人大比！'
        }
      ]
    } : null
  };
}
