import { StoryPhase } from '../../core/StoryManager.js';

export function getXiaoCaveScene(storyManager) {
  const isAlchemyDone = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) : false;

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
        promptText: '请教老师',
        dialogues: [
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: isAlchemyDone
              ? '“炎儿，筑基灵液已为你补足根基，【吸掌】与【八极崩】的暗劲要诀也已传你。披上黑袍去乌坦城米特尔拍卖场换些金币与丹药，切记莫在人前暴露炼药师身份！”'
              : '“小家伙，凝神御火！将紫叶兰草与洗髓花投入药鼎，把火候稳在绿色温区！”'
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
    // 一进入溶洞自动触发完整的「初遇药老 · 揭晓三年真相 · 震慑试探 · 正式拜师」过场
    onEnterCutscene: !isAlchemyDone ? {
      onCompleteAction: 'startAlchemy',
      dialogues: [
        {
          speaker: '神秘白光',
          avatar: '戒',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          shake: 8,
          text: '【刚踏入瀑布后的幽静溶洞，指间黑色古戒猛然绽放森白幽光！一缕诡异白烟袅袅升腾，在半空中化作一位白袍白发、虚幻飘渺的老者虚影……】'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“呼……沉睡了这么多年，总算吸够了灵魂温养的斗气。小娃娃，多谢你这三年兢兢业业的辛苦修炼，才让老夫这具残魂得以苏醒啊，嘿嘿！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          shake: 6,
          text: '“什么？！这三年我拼命修炼的斗气，全都是被你这老鬼暗中偷吸走了？！”【萧炎脸色骤变，双拳紧握，眼底压抑三年的屈辱轰然爆发！】'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '“你知道这三年我受了多少白眼吗？！族人嘲讽、纳兰嫣然当众退婚、连累我父亲在正堂低头受辱……全都是拜你所赐！我今日便是拼着毁掉母亲遗物，也要把你连戒带魂一起砸碎！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“啧啧，火气倒是不小。可就算你现在把我这把老骨头摔个粉碎，又能如何？你如今不过斗之气三段，凭萧家那几本黄阶功法，三年之后你拿什么上云岚宗赴那生死之约？”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          shake: 10,
          text: '【老者屈指一弹，一簇森白冷火骤然跃于指尖，整座溶洞瞬间冰火交织、空气扭曲！】“看清楚了！老夫生前乃大陆巅峰炼药尊者，吸了你三年斗气，便还你一场足以震动整个加玛帝国的造化！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '【感受到那簇白火中令人窒息的恐怖威压，萧炎强行压下怒火，目光骤然冷静下来】“前辈既有如此通天手段，为何偏偏选中我？天底下没有白掉的馅饼，你帮我，究竟图什么？”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“哈哈哈！好小子，受了这么大委屈还能瞬间冷静权衡利弊，这心性果然没让老夫看走眼！实话告诉你，老夫昔日遭逆徒背叛暗算，只剩残魂寄居古戒，日后需借你之手寻觅天地异火、重塑肉身。”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“你助老夫重见天日，老夫教你炼药术、传你顶级斗技，保你三年之内踏上云岚宗一雪前耻！小家伙，这笔师徒买卖，你做还是不做？”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '【脑海中闪过正堂里父亲萧战强忍屈辱的背影与纳兰嫣然居高临下的眼神，萧炎深吸一口气，不再犹豫，当场屈膝郑重行礼！】“弟子萧炎，拜见老师！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“好！乖徒儿快起来！你天生木属性中暗藏一丝火属性，正是万中无一的炼药奇才。你刚采的紫叶兰草与洗髓花正好派上用场——凝神静气，为师这就手把手教你控火，先炼一瓶【筑基灵液】补回这三年亏空！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“妙绝！头一遭控火便能稳住药性将筑基灵液萃取大成，你的灵魂感知力比老夫预想的还要出色！速将灵液倾入石池沐浴，趁药力未散，把这三年郁结的经脉彻底冲开！”'
      },
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        focusPos: { x: 0, y: -220 },
        shake: 8,
        text: '【炽热药力顺着周身毛孔汹涌灌入，枯竭三年的经脉寸寸复苏，体内斗之气节节攀升，一举冲破瓶颈！】“这种久违的力量感……我终于回来了！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“别光顾着高兴，境界上来了，手里也得有拿得出手的杀招！今日为师先传你两门斗技：黄阶高级【吸掌】用于远程拉扯聚敌，玄阶高级【八极崩】贴身暗劲叠加八重爆发，专破斗师霸体护甲！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“剩下的筑基灵液可别浪费了。披上这件黑袍遮住面容，去乌坦城【米特尔拍卖场】出手换些金币与保命丹药，也顺便见识见识外头的江湖！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【境界质变】正式拜药老为师，晋升【斗之气：七段】！气血上限提升至 150、攻击倍率提升至 125%！解锁斗技：[Q] 吸掌、[E] 八极崩！',
        shake: 10
      }
    ],
    unlockSkills: ['q', 'e'],
    upgradeRealmId: 'qi_7'
  };
}
