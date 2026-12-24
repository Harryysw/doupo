import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 3：瀑布隐秘溶洞 · 药老亲炼筑基灵液 & 九段亲炼四品聚气散
 * 严格遵循原著：
 * 1) 去掉旧版跳过修炼的 upgradeRealmId: 'qi_7' 和提前解锁斗技的 unlockSkills
 * 2) 斗之气阶段由药老亲炼【筑基灵液】；斗之气九段时回溶洞由药老亲炼四品【聚气散】
 */
export function getXiaoCaveScene(storyManager) {
  const isAlchemyDone = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) : false;
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;
  const isArenaWon = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
  const isGraduated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_8_ACADEMY_GRADUATED) : false;
  const isDouZhe = storyManager ? storyManager.hasFlag('douzhe_breakthrough_done') : false;
  const boughtIronPlate = storyManager ? storyManager.hasFlag('bought_iron_plate') : false;
  const ningxueDelivered = storyManager ? storyManager.hasFlag('ningxue_delivered') : false;
  const qiPillRefined = storyManager ? storyManager.hasFlag('qi_pill_refined') : false;
  const borrowedFromXuner = storyManager ? storyManager.hasFlag('borrowed_from_xuner') : false;
  const hasLiquidHerbs = storyManager ? storyManager.hasFlag('bought_liquid_herbs') : false;

  const needQiPill = isArenaWon && !isDouZhe;

  return {
    id: 'xiao_cave',
    name: '幽静溶洞 · 药鼎初鸣',
    sceneTheme: 'cave',
    defaultSpawn: { x: 0, y: -220 },
    bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
    obstacles: [
      { x: -200, y: -100, width: 45, height: 45, color: '#1f2438' },
      { x: 200, y: -100, width: 45, height: 45, color: '#1f2438' }
    ],
    npcs: [
      {
        id: 'yaolao_cave',
        name: '药老 (灵魂体)',
        avatar: '药',
        avatarBg: '#3742fa',
        color: '#70a1ff',
        x: 0,
        y: -110,
        promptText: needQiPill
          ? (qiPillRefined ? '询问聚气散服法' : '请老师亲炼四品【聚气散】')
          : (!isAlchemyDone && !hasLiquidHerbs ? '询问筑基灵液药材' : '请教修炼要诀'),
        isQuestTarget: needQiPill && !qiPillRefined,
        ambientBubble: needQiPill
          ? (qiPillRefined ? '快服下聚气散凝气成旋！' : '达到九段便来找为师炼【聚气散】！')
          : isGraduated
            ? '魔兽山脉历练在即，稳扎稳打！'
            : isDungeonCleared
              ? '明日去迦南学院校场会会若琳吧！'
              : isDouZhe
                ? (ningxueDelivered ? '商战已胜，趁夜潜入加列别院！' : '按 [L] 亲手炼一炉【凝血散】吧！')
                : isTraded
                  ? (boughtIronPlate ? '玄阶斗技到手，赴演武台扬名吧！' : '别忘了去坊市地摊淘那块黑铁片！')
                  : isAlchemyDone
                    ? '多去坊市地摊转转，再去拍卖场寄拍！'
                    : (hasLiquidHerbs
                      ? '药材齐了，看好了为师开炉炼液！'
                      : (borrowedFromXuner ? '快去乌坦坊市百草药材铺买药！' : '先找薰儿借钱，再去坊市买药！')),
        dialogues: [
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: isGraduated
              ? '“好徒儿，迦南学院的假条已经到手，乌坦城只是起点。多按 [K] 参悟精进斗技、备足丹药，接下来魔兽山脉的历练才真正精彩！”'
              : isDungeonCleared
                ? '“柳席已伏诛，那位古族斗皇也替你震慑了加列毕。休整妥当便去城南【迦南学院招生点】接受若琳导师的破水幕考校吧，按 [X] 切换玄重尺持握重斩正好克制水幕！”'
                : isDouZhe
                  ? (ningxueDelivered
                    ? '“萧家药铺的【凝血散】已彻底打垮加列药坊！今夜便是除掉柳席的最佳时机，潜入西侧暗巷【加列别院】时别忘了先手背刺，再用 [R] 吹火掌引燃毒雾！”'
                    : '“已转修《焚诀》并觉醒【斗气凡火】，按 [L] 打开炼药炉亲手炼制一份【凝血散】交予乌坦坊市萧家药铺管事，彻底断了加列家的财路！”')
                  : isTraded
                    ? (boughtIronPlate
                      ? '“拍卖场大赚了一笔，玄阶斗技【吸掌】与【吹火掌】也都到手了！休整妥当便去【萧家演武台】大比验真，让全族见识你的蜕变！”'
                      : '“拍卖场的事已办妥，不过乌坦城街道西侧那个古玩地摊上还有块暗藏玄阶斗技的【神秘黑铁片】，花 20 金币淘下来再去成人礼演武台，稳操胜券！”')
                    : isAlchemyDone
                      ? '“炎儿，纳戒里备好了两瓶【筑基灵液】，先浸泡淬体并按 [G] 打坐冲击斗之气七段！等进了乌坦坊市，别光顾着去拍卖场——多留意路边古玩地摊，顺便再去米特尔拍卖场寄拍灵液！”'
                      : (hasLiquidHerbs
                        ? '“退后几步看仔细了，为师今日便让你见识见识何为炼药术！”'
                        : (borrowedFromXuner
                          ? '“银两既已筹妥，怎么空着手就进洞了？巧妇难为无米之炊啊！快返回后山出城（或走萧家广场南大门）去【乌坦城坊市·百草药材铺】，花 80 金币买齐紫叶兰草、洗髓花与一阶木系魔核，再回溶洞找为师开炉炼液！”'
                          : '“巧妇难为无米之炊啊臭小子！炼制【筑基灵液】需紫叶兰草、洗髓花与一阶木系魔核三味灵材。先回后山找萧薰儿借 100 金币，再赴【乌坦城坊市·百草药材铺】把药买齐，最后回溶洞开炉！”'))
          }
        ]
      }
    ],
    doors: [
      {
        id: 'door_back_mountain',
        name: '返回 · 后山幽谷 ◀',
        x: 0,
        y: -280,
        radius: 30,
        targetScene: 'xiao_mountain',
        targetSpawn: { x: 0, y: 350 },
        isExitToWorldMap: false
      },
      {
        id: 'door_to_wutan',
        name: '穿过密道 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: 270,
        radius: 36,
        isExitToWorldMap: true,
        requirePhase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
        lockedReason: '尚未完成【筑基灵液】的炼化，经脉尚未重铸，不可离开！'
      }
    ],
    props: [],
    spawns: [],
    onEnterCutscene: (!isAlchemyDone && hasLiquidHerbs) ? {
      onCompleteAction: 'yaoLaoRefinesLiquid',
      dialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“不错，这瀑布后的溶洞清静隐蔽。紫叶兰草、洗髓花与一阶木系魔核都已备妥——你如今尚未成为斗者、无法催生斗气火焰，第一炉【筑基灵液】便由为师亲自出手，你且瞪大眼睛看好了！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          shake: 10,
          text: '【老者袖袍一挥，森白色的【骨灵冷火】骤然席卷药鼎！紫叶兰草、洗髓花与魔核先后投入，在冰火交融的恐怖温度下瞬间化作精纯翠绿药液！】'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '【目瞪口呆地盯着药鼎中翻涌的碧绿灵液，连呼吸都忘了】“只用几息便提纯出如此浓烈的药力……这就是大陆巅峰炼药尊者的手段吗？！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“嘿嘿，眼红了吧？等你日后凝聚气旋踏入【一星斗者】、唤醒体内斗气凡火，为师再手把手教你亲自控火成丹！眼下先把这炉【筑基灵液】收入纳戒，初次沐浴重开三年亏空的经脉！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        focusPos: { x: 0, y: -220 },
        shake: 8,
        text: '【炽热药力顺着周身毛孔汹涌灌入，枯竭三年的经脉寸寸复苏，斗之气瞬间冲至五段！】“这种久违的力量感……我终于回来了！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“剩下两瓶筑基灵液放在你纳戒 [I] 里了，浸泡后按 [G] 盘膝吐纳效率翻倍，很快便能一路冲破六段、七段！等你气息稳固，披上黑袍去乌坦城坊市逛逛——顺路去【米特尔拍卖场】寄拍灵液换金币！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【经脉重铸】重回【斗之气：五段】并获【筑基灵液×2】！打开纳戒 [I] 浸泡灵液、按 [G] 吐纳冲击七段，再赴乌坦坊市寻宝与拍卖！',
        shake: 8
      }
    ]
  };
}
