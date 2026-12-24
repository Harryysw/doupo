import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 7：加列别院 · 柳席雕花卧房（暗夜床榻刺杀 + 斗皇凌影震慑加列毕）
 * 严格遵循原著：
 * - 柳席正半躺在加列别院卧房的紫檀红帐大床上沾沾自喜，幻想明日得到萧薰儿
 * - 黑袍萧炎悄然绕过屏风摸近床榻，亲手按 [F] 发动【掀帐背刺 · ×2.0 先手重创】
 * - 斩杀柳席后，加列毕率众合围 -> 古族斗皇【凌影】现身震慑退敌
 */
export function getJialieDungeonScene(storyManager) {
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
  const dungeonIntroDone = storyManager ? storyManager.hasFlag('dungeon_intro_done') : false;

  const npcs = [];
  if (!isDungeonCleared) {
    npcs.push({
      id: 'liuxi_stealth_target',
      name: '柳席 (半躺红帐卧榻 · 毫无防备)',
      avatar: '柳',
      avatarBg: '#8e44ad',
      color: '#9b59b6',
      x: 0,
      y: 16,
      promptText: '掀帐背刺 · 暴起斩杀 (×2.0先手)',
      isQuestTarget: true,
      ambientBubble: '嘿嘿，明日便叫萧薰儿乖乖侍寝…',
      dialogues: [
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 0, y: 16 },
          text: '【衣衫半敞斜倚在紫檀红帐床榻上，摇着玉杯满脸淫笑，浑然未觉黑影已悄然立于床前】“区区萧家【凝血散】算什么……等明日加列毕借兵压境，那位水灵灵的萧薰儿小姐还不是乖乖送到本大师这张床上，嘿嘿——”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#ff4757',
          shake: 10,
          text: '【黑袍身影猛然掀开绯红床帐，赤红斗气骤然抵住其胸口轰然炸响！】“狗屁一品炼药师，也配玷污薰儿的名字？今晚，这张雕花大床便是你的葬身之地！”'
        },
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          shake: 10,
          text: '【惨叫一声连滚带爬翻下床榻，衣衫凌乱满脸惊恐！】“呃啊——！！什、什么人竟然摸进了本大师的卧房？！护卫都在哪——先吃本大师一记蚀骨毒雾！”'
        }
      ]
    });
  }

  return {
    id: 'jialie_dungeon',
    name: '加列别院 · 柳席雕花卧房',
    sceneTheme: 'bedchamber',
    defaultSpawn: { x: 0, y: -320 },
    bounds: { minX: -560, maxX: 560, minY: -440, maxY: 440 },
    obstacles: [
      // 雕花红木屏风与案几
      { x: -210, y: -120, width: 32, height: 150, color: '#5c2c24' },
      { x: 210, y: -120, width: 32, height: 150, color: '#5c2c24' },
      { x: 0, y: 165, width: 180, height: 34, color: '#4a231c' }
    ],
    npcs,
    props: [
      { propType: 'crate', dropItem: 'potion_hp', x: -380, y: -260 },
      { propType: 'crate', dropItem: 'coin', x: 380, y: -260 },
      { propType: 'crate', dropItem: 'coin', x: -380, y: 260 },
      { propType: 'crate', dropItem: 'potion_hp', x: 380, y: 260 }
    ],
    doors: [
      {
        id: 'door_back_street',
        name: '潜出暗巷 · 返回乌坦城主街 ◀',
        x: 0,
        y: -390,
        radius: 34,
        targetScene: 'wutan_street',
        targetSpawn: { x: -390, y: 0 },
        isExitToWorldMap: false
      },
      {
        id: 'door_back_to_map',
        name: '翻出别院高墙 · 乌坦城驿道舆图 🗺️',
        x: 0,
        y: 390,
        radius: 36,
        isExitToWorldMap: true
      }
    ],
    // 潜行阶段不直接刷敌对怪，由玩家摸到床榻前掀帐背刺后再切入 1v1
    spawns: [],
    isFinalBossZone: false,
    onEnterCutscene: !isDungeonCleared && !dungeonIntroDone ? {
      onCompleteAction: 'markDungeonIntro',
      dialogues: [
        {
          speaker: '旁白',
          avatar: '夜',
          avatarBg: '#1e272e',
          focusPos: { x: 0, y: 16 },
          text: '“夜深人静，加列别院深处的雕花卧房内红烛摇曳、熏香袅袅。黑袍掩面的萧炎悄无声息推窗潜入——屏风之后，柳席正衣衫半敞地斜躺在紫檀红帐大床上沾沾自喜。”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“嘘……别惊动院外护卫。绕过雕花屏风摸到床榻前，按 [F] 亲手掀帐发动【暗夜背刺】，先手重创他再速战速决！若他慌乱间撒出紫色毒雾，立刻用【[R] 吹火掌】引燃！”'
        }
      ]
    } : null,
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
        focusPos: { x: 0, y: 240 },
        shake: 10,
        text: '【轰！卧房雕花木门被震得粉碎，五星大斗师加列毕脸色铁青地率众合围庭院！】“好胆！竟敢夜闯加列府卧房暗杀柳席大师！给我乱刀剁碎这黑袍鼠辈！”'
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
        text: '【嗡——！卧房四周的烛影骤然扭曲凝固，一股令整座别院空气瞬间冰封的恐怖威压从天而降！黑衣如墨的身影无声踏出阴影！】“加列族长好大的威风。连小姐看重的人都敢动，加列家是不想在乌坦城立足了吗？”'
      },
      {
        speaker: '加列毕',
        avatar: '毕',
        avatarBg: '#c0392b',
        focusPos: { x: 0, y: 240 },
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
        text: '“嘶……竟然是一位斗皇巅峰的暗影护卫！炎儿，你那位薰儿小妮子的来历恐怕惊天动地。明日便是【迦南学院】在乌坦城招生的日子——先回乌坦城主街，去城南校场报到吧！”'
      }
    ]
  };
}
