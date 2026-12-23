import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 0：萧家测验广场 (随剧情阶段动态演进 + 动态头顶风评气泡 + 萧媚冷落互动选项)
 */
export function getXiaoPlazaScene(storyManager) {
  const phase = storyManager ? storyManager.phase : StoryPhase.PHASE_0_PROLOGUE;
  const arenaWon = phase >= StoryPhase.PHASE_6_ARENA_VICTORY;
  const ningxueDelivered = storyManager ? storyManager.hasFlag('ningxue_delivered') : false;

  const npcs = [];

  if (phase === StoryPhase.PHASE_0_PROLOGUE) {
    npcs.push({
      id: 'tester_man',
      name: '冷酷测验员',
      avatar: '考',
      avatarBg: '#57606f',
      color: '#718093',
      x: -75,
      y: -170,
      promptText: '接受测验',
      ambientBubble: '下一个，萧炎！别磨蹭！',
      dialogues: [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          text: '“下一个，萧炎！速速上前来手按魔石碑，莫要让全族子弟笑话！”'
        }
      ]
    });
    npcs.push({
      id: 'test_stone_prologue',
      name: '漆黑测验魔石碑',
      avatar: '碑',
      avatarBg: '#f39c12',
      color: '#f1c40f',
      x: 0,
      y: -170,
      promptText: '手抚魔石注入斗气',
      isQuestTarget: true,
      dialogues: [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          focusPos: { x: 0, y: -170 },
          text: '【看着石碑上闪烁的五个大字，凉飕飕宣布】——“【斗之力，三段！】级别：低级！”',
          shake: 6
        },
        {
          speaker: '围观族人哄笑',
          avatar: '众',
          avatarBg: '#353b48',
          text: '“哈哈！不出所料，这当年的绝顶大天才，如今果然又在原地踏步！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【指甲深陷掌心，神色平静得可怕】“斗之力，三段……人情冷暖，不过如此。”'
        },
        {
          speaker: '传讯族丁',
          avatar: '丁',
          avatarBg: '#7f8c8d',
          focusPos: { x: 0, y: -360 },
          text: '【匆忙跑来】“三少爷！云岚宗的纳兰小姐带着执事登门了，族长脸色铁青，速穿过北门去【迎客正堂】！”'
        }
      ]
    });
    npcs.push({
      id: 'xiaomei_plaza',
      name: '萧媚 (七段表妹)',
      avatar: '媚',
      avatarBg: '#e84393',
      color: '#fd79a8',
      x: -240,
      y: -80,
      promptText: '打招呼',
      ambientBubble: '七段啦，离那废物远点…',
      dialogues: [
        {
          speaker: '萧媚',
          avatar: '媚',
          avatarBg: '#e84393',
          text: '【眼神漠然微抬着下巴】“萧炎表哥……我已经突破到斗之气七段了。往后，咱们还是少来往些吧。”',
          choices: [
            {
              label: '淡然颔首：“恭喜表妹，往后各走各的路便是。”',
              tag: '心境沉稳 · 药老好感+5',
              action: 'moodCalm',
              nextDialogues: [
                {
                  speaker: '萧媚',
                  avatar: '媚',
                  avatarBg: '#e84393',
                  text: '【微微一怔，似未料到你如此平静，旋即轻轻别过头去】“……表哥明白就好。”'
                }
              ]
            },
            {
              label: '冷笑回击：“今日你对我爱答不理，来年可别后悔。”',
              tag: '战意炽盛 · 修为+25',
              action: 'moodSharp',
              nextDialogues: [
                {
                  speaker: '萧媚',
                  avatar: '媚',
                  avatarBg: '#e84393',
                  text: '【蹙眉冷哼一声】“表哥还是先顾好眼前的三段斗之气吧！”'
                }
              ]
            }
          ]
        }
      ]
    });
  } else {
    npcs.push({
      id: 'test_stone_prologue',
      name: '漆黑测验魔石碑',
      avatar: '碑',
      avatarBg: '#f39c12',
      color: '#f1c40f',
      x: 0,
      y: -170,
      promptText: '查看石碑',
      dialogues: [
        {
          speaker: '石碑冷光',
          avatar: '碑',
          avatarBg: '#f39c12',
          text: arenaWon
            ? '【黑石静默如铁】昔日“斗之力，三段”的耻辱已成云烟，如今全族都在传诵你的名字。'
            : '【黑石静默如铁】“斗之力，三段”的耻辱刻骨铭心。终有一日，这里会记住真正的萧炎。'
        }
      ]
    });
    npcs.push({
      id: 'xiaomei_plaza',
      name: '萧媚',
      avatar: '媚',
      avatarBg: '#e84393',
      color: '#fd79a8',
      x: -240,
      y: -80,
      promptText: '交谈',
      ambientBubble: arenaWon ? '萧炎表哥竟如此惊艳…早知当初…' : '云岚宗的人可不好惹啊…',
      dialogues: [
        {
          speaker: '萧媚',
          avatar: '媚',
          avatarBg: '#e84393',
          text: arenaWon
            ? '【俏脸微红，满眼懊悔与仰慕】“萧炎表哥……成人礼那日你大放异彩，连萧宁都不是你的对手。当初是我有眼无珠，表哥能原谅我么？”'
            : phase >= StoryPhase.PHASE_2_POST_DIVORCE
              ? '【神色复杂避开萧炎目光】“听……听说你在迎客厅当众把纳兰小姐休了？表哥，你当真不怕云岚宗震怒么……”'
              : '【淡淡瞥了一眼】“云岚宗的大人物正在正堂里等着呢，表哥还是快过去吧。”'
        }
      ]
    });
    if (phase >= StoryPhase.PHASE_2_POST_DIVORCE) {
      npcs.push({
        id: 'whisper_clansman',
        name: '萧克',
        avatar: '克',
        avatarBg: '#6c5ce7',
        color: '#a29bfe',
        x: 180,
        y: 60,
        promptText: '听听议论',
        ambientBubble: ningxueDelivered
          ? '萧家凝血散卖疯了！多亏三少爷！'
          : arenaWon
            ? '一年连跳四段，三少爷简直是妖孽！'
            : '听说了吗？萧炎把纳兰小姐给休了！',
        dialogues: [
          {
            speaker: '萧克',
            avatar: '克',
            avatarBg: '#6c5ce7',
            text: ningxueDelivered
              ? '“三少爷！如今整座乌坦城都在疯抢咱们萧家坊市的【凝血散】，加列家彻底抬不起头来啦！”'
              : arenaWon
                ? '“三少爷神威！昔日谁敢信一年前斗之力三段的你，如今竟一战震动全族！”'
                : '“听说纳兰小姐刚才带着执事满面铁青地冲出萧家大门，萧炎这小子疯了不成？！”'
          }
        ]
      });
    }
  }

  const xunerText =
    phase === StoryPhase.PHASE_0_PROLOGUE
      ? '【一袭紫裙，绝美脱俗】“萧炎哥哥，去测验石碑吧。不管结果如何，在薰儿心中，你永远是那个不可战胜的萧炎哥哥。”'
      : phase === StoryPhase.PHASE_1_DIVORCE
        ? '“迎客正堂气氛很不对劲，云岚宗的纳兰嫣然来者不善，萧炎哥哥快穿过北门去陪着萧叔叔吧！”'
        : arenaWon
          ? '【眸光盈盈含笑】“萧炎哥哥如今风华绝代，广场上那些曾经冷眼相待的族人，如今连直视你的勇气都没有了呢。”'
          : '“三十年河东，三十年河西……萧炎哥哥今天的傲骨，薰儿看在眼里。去后山静静心吧，薰儿随后也去寻你。”';

  npcs.push({
    id: 'xuner_plaza',
    name: '萧薰儿',
    avatar: '薰',
    avatarBg: '#2ed573',
    color: '#2ed573',
    x: 240,
    y: -100,
    promptText: '温情对话',
    ambientBubble: phase === StoryPhase.PHASE_0_PROLOGUE ? '萧炎哥哥，薰儿一直相信你。' : '三十年河东，三十年河西…',
    dialogues: [
      {
        speaker: '萧薰儿',
        avatar: '薰',
        avatarBg: '#2ed573',
        text: xunerText
      }
    ]
  });

  return {
    id: 'xiao_plaza',
    name: '萧家广场 · 测验魔石碑',
    sceneTheme: 'plaza',
    defaultSpawn: { x: 0, y: 120 },
    bounds: { minX: -600, maxX: 600, minY: -450, maxY: 450 },
    obstacles: [
      { x: -300, y: -200, width: 36, height: 36, color: '#4b382a' },
      { x: 300, y: -200, width: 36, height: 36, color: '#4b382a' },
      { x: -300, y: 180, width: 36, height: 36, color: '#4b382a' },
      { x: 300, y: 180, width: 36, height: 36, color: '#4b382a' }
    ],
    npcs,
    doors: [
      {
        id: 'door_to_hall',
        name: '步入 · 迎客正堂大门 ▶',
        x: 0,
        y: -390,
        radius: 32,
        targetScene: 'xiao_hall',
        targetSpawn: { x: 0, y: 200 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_1_DIVORCE,
        lockedReason: '年度斗气测验尚未完成，请先至中央【漆黑测验魔石碑】前测试！'
      },
      {
        id: 'door_to_mountain',
        name: '走入通道 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: 400,
        radius: 36,
        isExitToWorldMap: true,
        requirePhase: StoryPhase.PHASE_2_POST_DIVORCE,
        lockedReason: '云岚宗咄咄逼人，父亲在大堂一人支撑，请先去正堂解决退婚风波！'
      }
    ],
    props: [],
    spawns: [],
    onEnterCutscene: phase === StoryPhase.PHASE_0_PROLOGUE ? {
      dialogues: [
        {
          speaker: '旁白',
          avatar: '引',
          avatarBg: '#2c3e50',
          focusPos: { x: 0, y: -170 },
          text: '“加玛帝国乌坦城，萧家广场。巨大的黑色魔石碑耸立在中央，一年一度的斗气测验正在进行……”'
        },
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          focusPos: { x: 0, y: -170 },
          text: '“下一位，萧炎！走上前来手按【漆黑测验魔石碑】(按 [F] 交互)！”'
        }
      ]
    } : null
  };
}
