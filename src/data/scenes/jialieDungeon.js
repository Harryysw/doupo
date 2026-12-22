import { StoryPhase } from '../../core/StoryManager.js';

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
        lockedReason: '请先斩杀柳席与加列怒，凝聚气旋晋升一星斗者！'
      }
    ],
    // 第一波：暗夜突袭 —— 斩杀一品炼药师·柳席与贴身刀弩护卫
    spawns: isDungeonCleared ? [] : [
      { type: 'liuxi', x: 0, y: 20 },
      { type: 'guard', x: -180, y: -40 },
      { type: 'guard', x: 180, y: -40 },
      { type: 'archer', x: -340, y: 210 },
      { type: 'archer', x: 340, y: 210 }
    ],
    // 第二波前重磅名场面：加列毕暴怒合围 -> 薰儿身旁古族【斗皇·凌影】现身震慑！-> 留下一星斗师加列怒决战
    bossIntroDialogues: [
      {
        speaker: '加列毕',
        avatar: '毕',
        avatarBg: '#c0392b',
        focusPos: { x: 0, y: 250 },
        shake: 10,
        text: '【轰！别院厚重铁门被震得粉碎，加列族长加列毕脸色铁青地冲入庭院，身后数十名伏兵与一星斗师加列怒迅速合围！】“好胆！竟敢夜闯加列府暗杀柳席大师！给我乱刀剁碎这黑袍鼠辈！”'
      },
      {
        speaker: '萧炎(黑袍压低嗓音)',
        avatar: '炎',
        avatarBg: '#ff4757',
        text: '“糟了，加列毕亲自赶回来了！五星大斗师外加一星斗师合围，硬拼绝无胜算！”'
      },
      {
        speaker: '凌影',
        avatar: '影',
        avatarBg: '#1e272e',
        focusPos: { x: 0, y: 40 },
        shake: 14,
        text: '【嗡——！庭院四周的影子骤然扭曲凝固，一股令整座别院空气瞬间冰封的恐怖威压从天而降！一道黑衣如墨的身影无声踏出阴影！】“加列族长好大的威风。连小姐看重的人都敢动，加列家是不想在乌坦城立足了吗？”'
      },
      {
        speaker: '加列毕',
        avatar: '毕',
        avatarBg: '#c0392b',
        focusPos: { x: 0, y: 250 },
        shake: 8,
        text: '【加列毕脸色煞白，竟被那股威压逼得连退三步、冷汗直流！】“这、这股威压……斗皇？！乌坦城怎么会有斗皇强者？！前辈饶命，我加列家绝不敢招惹您背后之人！撤，外围人马速撤！”'
      },
      {
        speaker: '凌影',
        avatar: '影',
        avatarBg: '#1e272e',
        focusPos: { x: 0, y: 40 },
        text: '【黑影微微侧首，隔着暗影淡淡望了黑袍萧炎一眼】“小姐吩咐过，只护你周全、不夺你历练之机。加列毕与外围伏兵我替你挡下了，眼前这名一星斗师【加列怒】，便留给你自己磨刀吧。”【话音未落，黑影如烟消散！】'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“嘶……竟然是一位斗皇巅峰的暗影护卫！炎儿，你那位薰儿小妮子的来历，恐怕比你想象得还要惊天动地！先收敛心神——用【[E] 八极崩】击碎眼前加列怒的蓝色斗气霸体，趁 3 秒破韧易伤斩杀他！”'
      }
    ],
    bossSpawns: [
      { type: 'jialienu', x: 0, y: 250 }
    ],
    isFinalBossZone: false,
    upgradeRealmId: 'douzhe_1',
    // 入场自动过场：黑袍夜袭加列别院，撞破加列毕与柳席密谋，直接展开暗杀之战
    onEnterCutscene: !isDungeonCleared ? {
      dialogues: [
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 0, y: 20 },
          text: '“哈哈哈！只要明日再压低两成回春散价格，萧家坊市必垮！等萧战低头求饶之时，本大师便点名要那萧薰儿来陪酒！”'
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
          text: '“什、什么人？！来人呐，护驾！给我放箭射死这个黑袍刺客！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“柳席会抛洒三向毒火药粉，注意侧闪！先用【[Q] 吸掌】把柳席和后排弩手拉到近身，接【[E] 八极崩】与【[R] 吹火掌】速战速决！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '加列怒',
        avatar: '怒',
        avatarBg: '#fc5c65',
        text: '“噗——！斗师霸体竟被生生崩碎……暗劲入髓……还有那尊暗影斗皇……加列家完了……”',
        shake: 12
      },
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        text: '【收拳调息，望向庭院幽深的暗影】“柳席已伏诛，加列家族的坊市阴谋也彻底破产。只是刚才那位自称奉薰儿之命的斗皇强者凌影……薰儿，你究竟背负着怎样的身世？”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“想知道她的来历，便先让自己站在足以仰望她的高度！取走加列怒怀中的四品【聚气散】，今夜为师助你凝聚晶体气旋踏入【一星斗者】！明日便是【迦南学院】在乌坦城招生的日子，去南门看看吧！”'
      }
    ]
  };
}
