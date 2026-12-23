import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 7：加列别院仓库 · 暗夜潜行 1v1 斩柳席 + 斗皇凌影震慑加列毕
 * - 进图先进入【暗夜潜行阶段】：柳席背对大门正在药桌前得意清点回春散，不会直接开打
 * - 玩家亲自沿阴影摸近其身后按 [F] 发动【暗夜背刺 · ×2.0 先手暴击】，再切入正式 1v1 生死决战
 */
export function getJialieDungeonScene(storyManager) {
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;

  const npcs = [];
  if (!isDungeonCleared) {
    npcs.push({
      id: 'liuxi_stealth_target',
      name: '柳席 (背对门户 · 毫无防备)',
      avatar: '柳',
      avatarBg: '#8e44ad',
      color: '#9b59b6',
      x: 0,
      y: 20,
      promptText: '暗夜背刺 · 暴起斩杀 (×2.0先手)',
      isQuestTarget: true,
      ambientBubble: '嘿嘿，明日便叫萧战把萧薰儿送来…',
      dialogues: [
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          focusPos: { x: 0, y: 20 },
          text: '【背对着门口把玩药瓶，浑然未觉身后黑影悄然逼近】“可恶的【凝血散】……不过没关系，等明日加列毕借兵压境，萧家那位水灵灵的萧薰儿还不是乖乖落进本大师怀里，嘿嘿——”'
        },
        {
          speaker: '萧炎(黑袍压低嗓音)',
          avatar: '炎',
          avatarBg: '#ff4757',
          shake: 10,
          text: '【森寒掌风骤然抵住其后心，赤红斗气轰然炸响！】“狗屁一品炼药师，也配提薰儿的名字？今晚，你的命便留在这座别院吧！”'
        },
        {
          speaker: '柳席',
          avatar: '柳',
          avatarBg: '#8e44ad',
          shake: 8,
          text: '“呃啊——！！什、什么人竟然摸到了我背后？！护卫都在哪——先吃本大师一记蚀骨毒雾！”'
        }
      ]
    });
  }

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
    npcs,
    props: [
      { propType: 'crate', dropItem: 'potion_hp', x: -420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: 420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: -420, y: 300 },
      { propType: 'crate', dropItem: 'potion_hp', x: 420, y: 300 }
    ],
    doors: [
      {
        id: 'door_back_to_map',
        name: '离开加列别院 · 乌坦城驿道出口 🗺️',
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
    // 潜行阶段不直接刷怪，由玩家亲手摸近发动【暗夜背刺】后再切入 1v1 实战
    spawns: [],
    isFinalBossZone: false,
    onEnterCutscene: !isDungeonCleared ? {
      dialogues: [
        {
          speaker: '旁白',
          avatar: '夜',
          avatarBg: '#1e272e',
          focusPos: { x: 0, y: 20 },
          text: '“夜深人静，加列别院深处灯火昏暗。黑袍掩面的萧炎悄无声息翻入庭院阴影——前方药桌旁，柳席正背对着门户得意自语，丝毫未察觉死神已至。”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“嘘……别急着暴露。沿着石柱阴影摸到他背后，按 [F] 亲手发动【暗夜背刺】，先手废掉他半条命再速战速决！若他铺开紫色毒雾，立刻用【[R] 吹火掌】引爆！”'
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
