import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 6：萧家演武场 · 成人礼大比
 * - 萧宁战前以 NPC 形态立于擂台，先铺垫嘲讽再于魔石碑验真后跃台开战，消除凭空刷怪的突兀感
 * - 战后自动触发「萧玉欲上台护短 → 薰儿淡笑冷眼挡下」完整群像过场（并承接第一幕月夜浴房伏笔）
 */
export function getXiaoArenaScene(storyManager) {
  const isDefeated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isVerified = storyManager ? storyManager.hasFlag('arena_verified') : false;
  const bathDone = storyManager ? storyManager.hasFlag('xiaoyu_bath_done') : false;
  const bathPraise = storyManager ? storyManager.hasFlag('xiaoyu_bath_praise') : false;

  const arenaBattleSpawns = [
    { type: 'xiaoning', x: 0, y: -120 }
  ];

  const npcs = [
    {
      id: 'test_stone_arena',
      name: '测验魔石碑 (大比验真)',
      avatar: '碑',
      avatarBg: '#f39c12',
      color: '#f1c40f',
      x: 0,
      y: -250,
      promptText: isVerified ? '查看璀璨金光' : '手抚魔石考核',
      isQuestTarget: !isVerified && !isDefeated,
      dialogues: isVerified ? [
        {
          speaker: '测验魔石碑',
          avatar: '碑',
          avatarBg: '#f39c12',
          text: '石碑上“斗之力，七段！高级！”的耀眼金光尚未散去。'
        }
      ] : [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          focusPos: { x: 0, y: -250 },
          text: '【手掌剧颤，失声惊叫】“金光……璀璨夺目！【斗之力，七段！】级别：高级！！”',
          shake: 10
        },
        {
          speaker: '全场萧家族人',
          avatar: '众',
          avatarBg: '#353b48',
          text: '“轰——！短短一年连跳四段？！这根本不是天才，这是妖孽啊！大长老的脸色都绿了！”'
        },
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          focusPos: { x: 0, y: -120 },
          text: '【双目赤红，趁乱将一枚【增气散】吞入腹中，周身青光骤然暴涨，纵身跃上擂台中央！】“我不信！魔石碑坏了不成？擂台拳脚见真章，萧炎，滚过来尝尝我的【木石拳】！”',
          shake: 8
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“炎儿留意！这小子偷服了【增气散】，血量压低后会狂暴连冲三段，右键精准弹反可打断他的冲锋并叠暗劲；待药力反噬陷入虚弱时，用【[Q] 吸掌 → [R] 吹火掌】一举击溃！”'
        }
      ]
    },
    {
      id: 'yafei_arena',
      name: '雅妃 (贵宾席观礼)',
      avatar: '雅',
      avatarBg: '#e84118',
      color: '#e84118',
      x: -290,
      y: -210,
      promptText: '致意交谈',
      ambientBubble: isDefeated ? '萧家三少爷，果真深藏不露～' : '今日萧家大比，可真热闹呀～',
      dialogues: [
        {
          speaker: '雅妃',
          avatar: '雅',
          avatarBg: '#e84118',
          text: isDefeated
            ? '【美眸闪烁异彩，掩唇轻笑】“一年连跳四段，还把服用增气散的萧宁打得毫无还手之力……萧炎弟弟，姐姐越来越好奇你背后的高人了呢～”'
            : '“听说萧家今年成人礼热闹非凡，姐姐特意来贵宾席观礼，萧炎弟弟可要好好表现哦。”'
        }
      ]
    },
    {
      id: 'xiaoyu_arena',
      name: '萧玉 (看台观战)',
      avatar: '玉',
      avatarBg: '#e17055',
      color: '#fab1a0',
      x: 290,
      y: -210,
      promptText: '与看台表姐交谈',
      ambientBubble: isDefeated
        ? '这小混蛋怎么突然变这么强？！'
        : (bathDone ? '看什么看，把嘴闭严实点！' : '哼，萧宁不会输给那废物的！'),
      dialogues: isDefeated ? [
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          text: bathDone
            ? '【抱臂别过脸，耳根却微微发红，压低声音咬牙道】“算你小子争气……不过可别得意忘形！前些天偏房里的事，还有今日打伤萧宁这笔账，等迦南学院招生时咱们再算！”'
            : '【咬着银牙瞪了你一眼，眼中却藏不住震撼】“哼！有薰儿护着你算你走运，等迦南学院招生时咱们走着瞧！”'
        }
      ] : [
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          text: bathDone
            ? (bathPraise
              ? '【刚想冷嘲热讽，对上你的目光却猛地想起那句混账话，耳根刷地红透，强撑着凶巴巴压低声音】“看什么看！把嘴给我闭严实了！待会儿我弟弟萧宁可是八段修为，看他怎么在台上把你打趴下！”'
              : '【眼神微微一躲，耳根泛起一抹不易察觉的红晕，旋即强装镇定冷哼】“萧炎，前几日偏房的事你最好烂在肚子里！我弟弟萧宁可是八段修为，一会儿擂台上可有你好看的！”')
            : '“萧炎，别以为走运涨了几段斗之气就能翻天，我弟弟萧宁可是八段修为！”'
        }
      ]
    }
  ];

  // 战前铺垫：未开打前，萧宁以 NPC 身份抱臂立于擂台中央，可先对话感受挑衅氛围
  if (!isDefeated && !isVerified) {
    npcs.push({
      id: 'xiaoning_npc',
      name: '萧宁 (八段斗之气)',
      avatar: '宁',
      avatarBg: '#8854d0',
      color: '#a55eea',
      x: 0,
      y: -120,
      promptText: '听他挑衅',
      ambientBubble: '废物，敢上魔石碑验真吗？',
      dialogues: [
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          text: '【抱臂斜睨着你，嘴角挂着轻蔑冷笑】“哟，这不是昔日的大天才么？听说你近来偷偷摸摸修炼，怎么，还不快去北边【测验魔石碑】亮亮底细？等会儿擂台上，我可不会看在族长面子上留手！”'
        }
      ]
    });
  }

  return {
    id: 'xiao_arena',
    name: '萧家演武场 · 成人礼大比',
    sceneTheme: 'arena',
    defaultSpawn: { x: 0, y: 240 },
    bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
    obstacles: [
      { x: -380, y: 0, width: 20, height: 380, color: '#c0392b' },
      { x: 380, y: 0, width: 20, height: 380, color: '#c0392b' }
    ],
    npcs,
    doors: [
      {
        id: 'door_to_map',
        name: '走出演武场 · 乌坦城驿道出口 🗺️',
        x: 0,
        y: -360,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_dungeon',
        name: '暗夜潜行 · 突袭加列别院 ▶',
        x: 0,
        y: 350,
        radius: 32,
        targetScene: 'jialie_dungeon',
        targetSpawn: { x: 0, y: -340 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_6_ARENA_VICTORY,
        lockedReason: '请先在魔石碑验明境界，并在演武台上正面击垮萧宁！'
      }
    ],
    spawns: !isDefeated && isVerified ? arenaBattleSpawns : [],
    arenaBattleSpawns,
    onEnterCutscene: !isDefeated && !isVerified ? {
      dialogues: [
        {
          speaker: '大长老',
          avatar: '老',
          avatarBg: '#57606f',
          focusPos: { x: 0, y: -250 },
          text: '“族规严明！成人礼考核，先至正北【测验魔石碑】前亮明境界(按 [F] 交互)，再登擂台比武决胜！米特尔拍卖场的雅妃小姐也在贵宾席观礼，莫丢我萧家颜面！”'
        },
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          focusPos: { x: 0, y: -120 },
          text: '【站在擂台中央冷笑勾手】“萧炎，磨蹭什么？先去摸石碑验明境界，然后上台领教我的【木石拳】吧！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '萧宁',
        avatar: '宁',
        avatarBg: '#8854d0',
        text: '【狂吐鲜血倒飞出擂台，增气散药力彻底反噬】“噗……吸吐对冲的劲气……你怎么可能掌握两部玄阶斗技……！”',
        shake: 10
      },
      {
        speaker: '萧玉',
        avatar: '玉',
        avatarBg: '#e17055',
        focusPos: { x: 290, y: -210 },
        shake: 6,
        text: '【看台上俏脸骤变，迈开修长美腿便欲冲上擂台为弟弟出头】“萧炎你这小混蛋，下手这么狠！看本小姐今天不教训你——”'
      },
      {
        speaker: '萧薰儿',
        avatar: '薰',
        avatarBg: '#2ed573',
        focusPos: { x: 140, y: -120 },
        text: '【莲步轻移悄然挡在擂台前，紫眸罕见地泛起一抹冷意】“萧玉表姐，擂台切磋拳脚无眼，萧宁偷服增气散在先，表姐还是莫要坏了族规才好。”'
      },
      {
        speaker: '萧玉',
        avatar: '玉',
        avatarBg: '#e17055',
        focusPos: { x: 290, y: -210 },
        text: bathDone
          ? '【被薰儿周身无形威压惊得微滞，又瞥见你似笑非笑的眼神，耳根一红咬牙跺脚】“哼！有薰儿护着你算你走运——小混蛋，等迦南学院招生时咱们新账旧账一起算！”'
          : '【被薰儿周身那股无形威压惊得微滞，咬牙跺脚】“哼！有薰儿护着你算你走运，等迦南学院招生时咱们走着瞧！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【一战扬名】修为稳步踏入【斗之气：八段】并获赠【筑基灵液×1】！全族震惊，雅妃与萧玉皆刮目相看！',
        shake: 8
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“炎儿，成人礼一战已洗刷三年耻辱！趁热打铁回【瀑布隐秘溶洞】打坐浸泡灵液冲刺【斗之气：九段】，待你臻至九段，为师亲手替你炼制四品【聚气散】晋升一星斗者、择定主修功法，再去炼【凝血散】彻底击垮加列家与柳席！”'
      }
    ]
  };
}
