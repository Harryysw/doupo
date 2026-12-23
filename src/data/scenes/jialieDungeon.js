import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 7：加列别院仓库 · 暗夜 1v1 斩柳席 + 斗皇凌影震慑加列毕
 * 严格遵循原著：
 * - 1v1 暗夜刺杀一品炼药师柳席（背刺先手 ×2.0、吸掌打断毒术施法）
 * - 斩杀柳席后，加列毕率众合围 -> 古族斗皇【凌影】现身震慑加列毕收尾（彻底移除非原著加列怒与缴获聚气散）
 */
export function getJialieDungeonScene(storyManager) {
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;

  return {
    id: 'jialie_dungeon',
    name: '加列别院仓库 · 暗夜斩柳席',
    sceneTheme: 'dungeon',
    defaultSpawn: { x: 0, y: -340 },
    bounds: { minX: -650, maxX: 650, minY: -500, maxY: 500 },
    obstacles: [
      { x: -220, y: -120, width: 40, height: 150, color: '#2c3e50' },
      { x: 220, y: -120, width: 40, height: 150, color: '#2c3e50' },
      { x: 0, y: 120, width: 220, height: 40, color: '#2c3e50' }
    ],
    npcs: [],
    props: [
      { propType: 'crate', dropItem: 'potion_hp', x: -420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: 420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: -420, y: 300 },
      { propType: 'crate', dropItem: 'potion_hp', x: 420, y: 300 }
    ],
    doors: [
      {
        id: 'door_back_to_map',
        name: '离开加列别院 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -440,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_canaan',
        name: '前往 · 迦南学院乌坦城招生点 ▶',
        x: 0,
        y: 440,
        radius: 34,
        targetScene: 'canaan_exam',
        targetSpawn: { x: 0, y: 240 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_7_DUNGEON_CLEARED,
        lockedReason: '请先在加列别院暗夜斩杀一品炼药师柳席，彻底瓦解加列家阴谋！'
      }
    ],
    // 严格遵循原著：仅 1v1 暗杀一品炼药师·柳席
    spawns: isDungeonCleared ? [] : [
      { type: 'liuxi', x: 0, y: 20 }
    ],
    isFinalBossZone: false,
    onEnterCutscene: !isDungeonCleared ? {
      dialogues: [
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 0, y: 20 },
          text: '“可恶！萧家从哪弄来的【凝血散】，竟把加列药坊打得毫无还手之力！等明日加列毕借兵压境，本大师定要萧战亲手把萧薰儿送到我别院赔罪！”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -340 },
          shake: 6,
          text: '【黑袍身影从梁柱阴影中悄然跃下，掌心火芒吞吐】“狗屁一品炼药师，也配提薰儿的名字？今晚，你的命便留在这座别院吧！”'
        },
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 0, y: 20 },
          text: '“什、什么人？！竟然摸进了内院！护卫都在哪——先吃本大师一记蚀骨毒粉！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“暗夜先手有奇效！趁他尚未反应过来，第一击贴身背刺可打出【×2.0 暗夜背刺暴击】！他抬手蓄力毒粉时，立刻甩【[Q] 吸掌】打断施法并衔接【[R] 吹火掌】或【[E] 八极崩】速杀！”'
        }
      ]
    } : null,
    // 斩杀柳席后，原著经典收尾：加列毕暴怒合围 -> 薰儿身旁古族【斗皇·凌影】现身震慑退敌！
    onCompleteDialogues: [
      {
        speaker: '柳席',
        avatar: '柳',
        avatarBg: '#8e44ad',
        text: '“呃啊……毒术竟被生生打断……你究竟是何方神圣……”【一品炼药师柳席气绝倒地！】',
        shake: 10
      },
      {
        speaker: '加列毕',
        avatar: '毕',
        avatarBg: '#c0392b',
        focusPos: { x: 0, y: 250 },
        shake: 10,
        text: '【轰！别院厚重铁门被震得粉碎，五星大斗师加列毕脸色铁青地率众合围庭院！】“好胆！竟敢夜闯加列府暗杀柳席大师！给我乱刀剁碎这黑袍鼠辈！”'
      },
      {
        speaker: '萧炎(黑袍压低嗓音)',
        avatar: '炎',
        avatarBg: '#ff4757',
        text: '“糟了，加列毕亲自赶回来了！五星大斗师亲至，硬拼绝无胜算！”'
      },
      {
        speaker: '凌影',
        avatar: '影',
        avatarBg: '#1e272e',
        focusPos: { x: 0, y: 40 },
        shake: 14,
        text: '【嗡——！庭院四周的影子骤然扭曲凝固，一股令整座别院空气瞬间冰封的恐怖威压从天而降！黑衣如墨的身影无声踏出阴影！】“加列族长好大的威风。连小姐看重的人都敢动，加列家是不想在乌坦城立足了吗？”'
      },
      {
        speaker: '加列毕',
        avatar: '毕',
        avatarBg: '#c0392b',
        focusPos: { x: 0, y: 250 },
        shake: 8,
        text: '【加列毕脸色煞白，竟被那股威压逼得连退三步、冷汗直流！】“这、这股威压……斗皇？！乌坦城怎么会有斗皇强者？！前辈饶命，我加列家绝不敢招惹您背后之人！速撤，统统撤退！”'
      },
      {
        speaker: '凌影',
        avatar: '影',
        avatarBg: '#1e272e',
        focusPos: { x: 0, y: 40 },
        text: '【黑影微微侧首，隔着暗影淡淡望了黑袍萧炎一眼】“小姐吩咐过，只护你周全。柳席既已伏诛，加列家经此一役再无翻身之日，少爷好自为之。”【话音未落，黑影如烟消散！】'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“嘶……竟然是一位斗皇巅峰的暗影护卫！炎儿，你那位薰儿小妮子的来历恐怕惊天动地。明日便是【迦南学院】在乌坦城招生的日子——确保已突破一星斗者并背好玄重尺，去南门校场吧！”'
      }
    ]
  };
}
