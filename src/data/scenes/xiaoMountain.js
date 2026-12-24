import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 2：萧家后山 · 独坐宣泄、药老苏醒拜师与向薰儿借钱买第一副药材
 */
export function getXiaoMountainScene(storyManager) {
  const hasMetYaoLao = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED) : false;
  const isAlchemyDone = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) : false;
  const isArenaWon = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;
  const borrowedFromXuner = storyManager ? storyManager.hasFlag('borrowed_from_xuner') : false;
  const borrowPromise = storyManager ? storyManager.hasFlag('xuner_borrow_promise') : false;
  const boughtLiquidHerbs = storyManager ? storyManager.hasFlag('bought_liquid_herbs') : false;

  const xunerDialogues = hasMetYaoLao && !borrowedFromXuner
    ? [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '【浅笑盈盈走来，递出一只绣着青莲的鼓囊钱袋】“萧炎哥哥，刚才薰儿瞧见你神情忽然开朗了许多……可是需要些金币去采买修炼药材？这里正好有一百金币，萧炎哥哥先拿去用吧。”',
          choices: [
            {
              label: '“这钱算我借你的，我写张借条，绝不白拿！”',
              tag: '+100金币 · 薰儿羁绊+8',
              action: 'borrowIou',
              nextDialogues: [
                {
                  speaker: '萧薰儿',
                  avatar: '薰',
                  avatarBg: '#2ed573',
                  text: '【掩唇轻笑，收下你认真的模样】“萧炎哥哥还是这么要强呢。好呀，这笔账薰儿记下了——乌坦城坊市的百草药材铺药材最全，买齐灵材后再回南面瀑布后的溶洞静修吧！”'
                }
              ]
            },
            {
              label: '“多谢薰儿，这一百金币，日后我十倍还你！”',
              tag: '+100金币 · 薰儿羁绊+15',
              action: 'borrowPromise',
              nextDialogues: [
                {
                  speaker: '萧薰儿',
                  avatar: '薰',
                  avatarBg: '#2ed573',
                  text: '【美眸弯成月牙，耳尖微红】“薰儿不要什么十倍利息，只要萧炎哥哥平平安安便好。快去乌坦城坊市买齐药材，再回南面瀑布后的溶洞静修吧！”'
                }
              ]
            }
          ]
        }
      ]
    : [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: isDungeonCleared
            ? '【轻挽青丝，温柔含笑】“萧炎哥哥如今已经踏入斗者，连加列家的风波也平息了。明天迦南学院招生，薰儿在城南校场等你哦。”'
            : isArenaWon
              ? '【美眸闪动着欣喜笑意】“成人礼上萧炎哥哥实在太耀眼了！离突破一星斗者只差一步之遥，若累了便在后山按 [G] 打坐调息一会儿吧。”'
              : isAlchemyDone
                ? '“萧炎哥哥气息沉稳了好多呢！乌坦城坊市鱼龙混杂，外出采买与寄拍时记得披好黑袍、万事小心哦。”'
                : hasMetYaoLao
                  ? (boughtLiquidHerbs
                    ? '【眉眼弯弯，轻声叮嘱】“药材都买齐啦？南面瀑布后的溶洞清静隐蔽，快进去静修吧，薰儿替你守着山道呢。”'
                    : (borrowPromise
                      ? '【眉眼弯弯，轻声叮嘱】“钱袋收好啦，从北面山道打开舆图（或回广场走南大门）就能去【乌坦城坊市·百草药材铺】采买药材，买齐后再回瀑布溶洞静修哦。”'
                      : '【浅笑收起那张字迹遒劲的借条】“钱袋收好啦，借条薰儿也替你收着呢。快从北面山道前往【乌坦城坊市·百草药材铺】买齐药材，再回瀑布溶洞静修吧。”'))
                  : '“大厅里退婚的血书，薰儿都听说了。萧炎哥哥一身傲骨，那纳兰嫣然日后定会悔断肝肠！”'
        }
      ];

  return {
    id: 'xiao_mountain',
    name: '萧家后山 · 幽谷松林',
    sceneTheme: 'mountain',
    defaultSpawn: { x: 0, y: -320 },
    bounds: { minX: -650, maxX: 650, minY: -480, maxY: 480 },
    obstacles: [
      { x: -300, y: -180, width: 90, height: 60, color: '#3d4b3e' },
      { x: 320, y: -160, width: 80, height: 70, color: '#3d4b3e' },
      { x: -200, y: 220, width: 150, height: 28, color: '#2f3b30' },
      { x: 220, y: 220, width: 150, height: 28, color: '#2f3b30' }
    ],
    npcs: [
      {
        id: 'xuner_mountain',
        name: '萧薰儿',
        avatar: '薰',
        avatarBg: '#2ed573',
        color: '#2ed573',
        x: 280,
        y: -260,
        promptText: hasMetYaoLao && !borrowedFromXuner ? '借百枚金币购药' : '温情倾诉',
        isQuestTarget: hasMetYaoLao && !borrowedFromXuner,
        ambientBubble: hasMetYaoLao && !borrowedFromXuner ? '萧炎哥哥，药材钱薰儿准备好了～' : '后山清静，适合吐纳练拳。',
        dialogues: xunerDialogues
      }
    ],
    props: [
      { propType: 'crate', dropItem: 'coin', x: -180, y: -300 },
      { propType: 'crate', dropItem: 'potion_hp', x: 160, y: -320 }
    ],
    doors: [
      {
        id: 'door_back_plaza',
        name: '走入山道 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -440,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_cave',
        name: '踏入 · 瀑布后隐秘溶洞 ▶',
        x: 0,
        y: 420,
        radius: 32,
        targetScene: 'xiao_cave',
        targetSpawn: { x: 0, y: -230 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        lockedReason: '先在此静下心来面对古戒中的变故吧……'
      }
    ],
    spawns: [{ type: 'dummy', x: -70, y: -170 }],
    onEnterCutscene: !hasMetYaoLao ? {
      onCompleteAction: 'meetYaoLaoInMountain',
      dialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -240 },
          text: '“休书是写下了，可三年之约转瞬即逝……这三年无论怎么苦修，体内斗气都莫名其妙流逝殆尽，凭斗之气三段，拿什么上云岚宗？”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -240 },
          shake: 6,
          text: '【望着手指上母亲遗留的漆黑古戒，满腔屈辱与不甘骤然涌上心头，抬手便要将其狠狠摔向青石！】“老天爷，你当真要把我逼上绝路吗？！”'
        },
        {
          speaker: '神秘白光',
          avatar: '戒',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -180 },
          shake: 10,
          text: '【嗡——！就在古戒即将脱手的刹那，戒面骤然绽放森白幽光！一缕白烟升腾，化作一位白袍白发、虚幻飘渺的老者虚影！】'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -180 },
          text: '“啧啧，小娃娃，别乱摔东西啊！这三年你兢兢业业修炼的斗气，总算把老夫这具残魂温养醒了，嘿嘿！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -240 },
          shake: 8,
          text: '“什么？！这三年我沦为废物、受尽白眼与退婚之辱，全都是你这老鬼在暗中偷吸我的斗气？！”【萧炎双目赤红，拳风紧握！】'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -180 },
          text: '“火气倒是不小。可凭你如今斗之气三段和萧家那几本黄阶功法，就算没有老夫，三年后你拿什么上云岚宗赴那生死之约？”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -180 },
          shake: 12,
          text: '【老者屈指一弹，一簇森白冷火跃于指尖，松林瞬间冰火交织！】“老夫生前乃大陆巅峰炼药尊者，吸了你三年斗气，便还你一场震动帝国的造化！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -240 },
          text: '【感受着白火中令人窒息的恐怖威压，萧炎强压怒火，目光骤然冷静】“前辈既有通天手段，为何偏偏选中我？你帮我，究竟图什么？”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -180 },
          text: '“好小子，这心性果然没看走眼！老夫遭逆徒背叛只剩残魂，日后需借你之手寻觅天地异火、重塑肉身。你助我重见天日，我教你炼药与绝学——这笔师徒买卖，做不做？”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -240 },
          text: '【脑海闪过正堂里父亲忍辱的背影，萧炎不再犹豫，屈膝郑重行礼！】“弟子萧炎，拜见老师！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: 420 },
          text: '“好徒儿！你天生木中带火，是绝佳炼药苗子。为师给你开好【筑基灵液】方子（紫叶兰草、洗髓花、一阶木系魔核）——先找旁边那小妮子凑 100 金币，再去【乌坦城坊市·百草药材铺】买齐三味灵材，最后回南边瀑布后的溶洞，由为师开炉炼液！”'
        }
      ]
    } : null
  };
}
