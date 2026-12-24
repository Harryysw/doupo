import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 4：乌坦城坊市街道
 * 新增：
 * - 地摊 20 金币淘【神秘黑铁片】领悟玄阶低级【吸掌】+ 药老亲授【吹火掌】（吸吐对冲组合技）
 * - 萧家坊市药铺管事：交付【凝血散】引爆乌坦商战，瓦解加列药坊
 * - 动态路人风评气泡：随剧情阶段完整呈现全城态度反转
 */
export function getWutanStreetScene(storyManager) {
  const isAlchemyDone = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) : false;
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const boughtLiquidHerbs = storyManager ? storyManager.hasFlag('bought_liquid_herbs') : false;
  const isArenaWon = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
  const streetIntroDone = storyManager ? storyManager.hasFlag('street_intro_done') : false;
  const boughtIronPlate = storyManager ? storyManager.hasFlag('bought_iron_plate') : false;
  const ningxueDelivered = storyManager ? storyManager.hasFlag('ningxue_delivered') : false;
  const isDouZhe = storyManager ? storyManager.hasFlag('douzhe_breakthrough_done') : false;

  const npcs = [
    {
      id: 'passerby',
      name: '坊市茶摊老伯',
      avatar: '茶',
      avatarBg: '#7f8c8d',
      color: '#bdc3c7',
      x: -170,
      y: -150,
      promptText: '打听消息',
      ambientBubble: isDungeonCleared
        ? '柳席暴毙、加列家彻底垮台喽！'
        : ningxueDelivered
          ? '萧家【凝血散】神效无双，抢爆了！'
          : isArenaWon
            ? '萧家三少爷大比惊艳全城啊！'
            : '加列家回春散把萧家逼到绝路啦…',
      dialogues: [
        {
          speaker: '茶摊老伯',
          avatar: '茶',
          avatarBg: '#7f8c8d',
          text: isDungeonCleared
            ? '“哎哟客官，听说昨夜加列别院火光冲天，那位不可一世的柳席大师竟离奇毙命，加列家族的药坊一夜之间全垮喽！”'
            : ningxueDelivered
              ? '“全乌坦城都在夸萧家坊市新出的【凝血散】！比加列家的回春散便宜又管用，加列家铺子如今连个鬼影都没有！”'
              : isArenaWon
                ? '“听说了吗？萧家三少爷在成人礼大比上一年连跳四段、力挫八段的萧宁！可惜加列家仗着柳席的回春散还在死死压着萧家坊市啊……”'
                : isTraded
                  ? '“听说萧家成人礼大比在演武台正式开始了，不过加列家族靠着柳席炼的回春散，快把萧家坊市逼上绝路啦！”'
                : '“米特尔拍卖场就在街道东侧，首席拍卖师雅妃小姐亲自坐镇。街角那个破旧地摊偶尔能淘到稀罕铁片，客官不妨去瞧瞧！”'
        }
      ]
    },
    {
      id: 'herb_merchant_street',
      name: boughtLiquidHerbs ? '百草药材铺掌柜 (灵材补给)' : '百草药材铺 · 筑基灵材套组 (80🪙)',
      avatar: '药',
      avatarBg: '#16a085',
      color: '#1abc9c',
      x: 240,
      y: -85,
      promptText: boughtLiquidHerbs ? '补购炼药灵材 (40🪙)' : '花 80 金币买齐三味筑基灵材',
      isQuestTarget: !isAlchemyDone && !boughtLiquidHerbs,
      ambientBubble: boughtLiquidHerbs
        ? '紫叶兰草、洗髓花常年现货！'
        : '紫叶兰草、洗髓花、一阶木系魔核，打包 80 金币！',
      dialogues: []
    },
    {
      id: 'stall_iron_plate',
      name: boughtIronPlate ? '古玩地摊老汉 (已售罄)' : '古玩地摊 · 神秘黑铁片 (20🪙)',
      avatar: '摊',
      avatarBg: '#d35400',
      color: '#ffa502',
      x: -320,
      y: 20,
      promptText: boughtIronPlate ? '闲聊两句' : '花 20 金币淘下神秘黑铁片',
      isQuestTarget: !boughtIronPlate,
      ambientBubble: boughtIronPlate ? '那块黑铁片真值钱？' : '祖传生锈黑铁片，20金币甩卖咯！',
      dialogues: []
    },
    {
      id: 'xiao_shop_manager',
      name: ningxueDelivered ? '萧家药铺管事 (凝血散热销)' : '萧家坊市药铺管事',
      avatar: '管',
      avatarBg: '#27ae60',
      color: '#2ed573',
      x: -240,
      y: 230,
      promptText: ningxueDelivered ? '查看商战捷报' : '交付【凝血散】反击加列家',
      isQuestTarget: isDouZhe && !ningxueDelivered,
      ambientBubble: ningxueDelivered
        ? '凝血散供不应求，萧家大胜！'
        : isDouZhe
          ? '急需一份【凝血散】反击加列家！'
          : '唉，加列家压价，铺子快撑不住了…',
      dialogues: []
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
        ambientBubble: ningxueDelivered ? '可恶！萧家哪来的凝血散？！' : '回春散半价！萧家等着关门吧！',
        dialogues: [
          {
            speaker: '加列奥',
            avatar: '奥',
            avatarBg: '#d35400',
            text: ningxueDelivered
              ? '“该死！萧家是从哪请来的高阶炼药师，竟弄出比回春散更强的【凝血散】？！父亲已经气急败坏去请柳席大师商议对策了！”'
              : '“哈哈哈！有柳席大师亲手炼制的【回春散】，萧家坊市不出半月便得关门大吉！等萧家垮了，那位萧薰儿小姐还不是乖乖落进本少爷手里？”'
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
        ambientBubble: ningxueDelivered ? '哼，何方鼠辈敢坏我药坊！' : '萧家小美人，迟早归本大师…',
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
            text: ningxueDelivered
              ? '“哼，这厮的药坊已经被你的【凝血散】打垮，正气急败坏呢！趁今夜从西侧暗巷潜入【加列别院】，彻底了结这个祸害！”'
              : isDouZhe
                ? '“你既已晋升斗者并觉醒凡火，先按 [L] 炼出【凝血散】交给萧家药铺断其财路，再趁夜潜入加列别院收拾这厮！”'
                : isArenaWon
                  ? '“成人礼既已扬名，快回瀑布溶洞冲击斗之气九段、炼【聚气散】晋升斗者，随后便拿这狂妄小子开刀！”'
                  : isTraded
                    ? '“拍卖场的事已了结，先去萧家演武台扬名立万、突破斗者，回头再趁夜收拾这狂妄之徒！”'
                    : '“哼，区区一个靠低劣手法勉强入品的一品炼药师，也敢如此狂妄！炎儿，先去拍卖场办正事、成人礼扬名并突破斗者，日后再去加列别院收拾这厮！”'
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
        id: 'door_back_xiao_estate',
        name: '正北长街 · 返回萧家大门 (进入萧家府邸) ◀',
        x: 0,
        y: -400,
        radius: 36,
        targetScene: 'xiao_plaza',
        targetSpawn: { x: 0, y: 320 },
        isExitToWorldMap: false
      },
      {
        id: 'door_to_auction',
        name: '东侧朱楼 · 步入米特尔拍卖行内厅 ▶',
        x: 500,
        y: 0,
        radius: 32,
        targetScene: 'wutan_auction',
        targetSpawn: { x: -300, y: 0 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
        lockedReason: '手头尚无【筑基灵液】可供寄拍！请先在百草药材铺买齐药材，回瀑布溶洞炼成灵液后再进米特尔拍卖行！'
      },
      {
        id: 'door_to_jialie',
        name: '西侧暗巷 · 暗夜潜入加列别院 (柳席卧房) ▶',
        x: -500,
        y: 0,
        radius: 34,
        targetScene: 'jialie_dungeon',
        targetSpawn: { x: 0, y: -320 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_6_ARENA_VICTORY,
        lockedReason: '加列别院守卫森严，请先在萧家成人礼扬名并炼成【凝血散】动摇其根基后再夜袭！'
      },
      {
        id: 'door_to_canaan_exam',
        name: '城南彩旗校场 · 前往迦南学院招生点 ▶',
        x: 0,
        y: 400,
        radius: 34,
        targetScene: 'canaan_exam',
        targetSpawn: { x: 0, y: 240 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_7_DUNGEON_CLEARED,
        lockedReason: '迦南学院招生大典将于斩杀柳席、化解加列家危机后的次日正式开启！'
      },
      {
        id: 'door_to_city_map',
        name: '城中驿站 · 打开乌坦城双层舆图 🗺️',
        x: -440,
        y: -340,
        radius: 34,
        isExitToWorldMap: true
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
          focusPos: isAlchemyDone ? { x: -320, y: 20 } : { x: 240, y: -85 },
          text: isAlchemyDone
            ? '“咦？炎儿且慢——左侧那个古玩地摊上，有块生锈黑铁片透着古怪斗技波动！先花 20 金币淘下来，再去东侧【米特尔拍卖场】寄拍筑基灵液！”'
            : '“炎儿先办正事：右侧【百草药材铺】花 80 金币买齐紫叶兰草、洗髓花与一阶木系魔核！咦，西侧那个古玩地摊上有块生锈黑铁片透着古怪斗技波动，剩下的 20 金币正好顺手淘下来，再回瀑布溶洞炼液！”'
        }
      ]
    } : null
  };
}
