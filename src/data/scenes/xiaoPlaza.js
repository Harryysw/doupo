import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 0：萧家测验广场 (随剧情阶段动态演进 + 动态头顶风评气泡 + 萧媚冷落互动选项)
 */
export function getXiaoPlazaScene(storyManager) {
  const phase = storyManager ? storyManager.phase : StoryPhase.PHASE_0_PROLOGUE;
  const arenaWon = phase >= StoryPhase.PHASE_6_ARENA_VICTORY;
  const dungeonCleared = phase >= StoryPhase.PHASE_7_DUNGEON_CLEARED;
  const ningxueDelivered = storyManager ? storyManager.hasFlag('ningxue_delivered') : false;
  const plazaIntroDone = storyManager ? storyManager.hasFlag('plaza_intro_done') : false;
  const xiaomeiPrologueDone = storyManager ? storyManager.hasFlag('xiaomei_prologue_done') : false;
  const xiaomeiChoseSharp = storyManager ? storyManager.hasFlag('xiaomei_choice_sharp') : false;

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
      promptText: xiaomeiPrologueDone ? '擦肩而过' : '打招呼',
      ambientBubble: xiaomeiPrologueDone
        ? (xiaomeiChoseSharp ? '哼，嘴硬有什么用…' : '他刚才居然那么平静…')
        : '七段啦，离那废物远点…',
      dialogues: xiaomeiPrologueDone ? [
        {
          speaker: '萧媚',
          avatar: '媚',
          avatarBg: '#e84393',
          text: xiaomeiChoseSharp
            ? '【轻哼一声别过脸去】“话已说尽，表哥还是快去魔石碑前测验吧，莫让测验员等急了。”'
            : '【轻轻拢了拢袖口，神色有些不自然】“……测验员已经在催了，表哥快去石碑前吧。”'
        }
      ] : [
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

  // 第一幕·萧玉细腻情感线：炼成筑基灵液、苦修归来后，东北角内院偏房亮起暖黄烛火与水雾（贴合原著“修炼归来一身疲惫”）
  const bathDone = storyManager ? storyManager.hasFlag('xiaoyu_bath_done') : false;
  if (phase >= StoryPhase.PHASE_4_ALCHEMY_SUCCESS && phase <= StoryPhase.PHASE_7_DUNGEON_CLEARED) {
    npcs.push({
      id: 'xiaoyu_bathhouse_door',
      name: bathDone ? '紧闭的内院偏房' : '水雾缭绕的偏房木门',
      avatar: '雾',
      avatarBg: '#e17055',
      color: '#fab1a0',
      x: 370,
      y: -250,
      promptText: bathDone ? '侧耳细听' : '推开偏房木门',
      isQuestTarget: !bathDone && phase >= StoryPhase.PHASE_4_ALCHEMY_SUCCESS && phase <= StoryPhase.PHASE_6_ARENA_VICTORY,
      ambientBubble: bathDone ? '门栓反锁着，隐约还有兰香…' : '氤氲热气与淡淡兰香…',
      dialogues: bathDone ? [
        {
          speaker: '内院偏房',
          avatar: '雾',
          avatarBg: '#e17055',
          text: '【木门已从里面死死反锁，门缝间仍飘着一丝淡淡草药兰香。想起方才屏风后的惊鸿一瞥与萧玉羞恼欲绝的模样，萧炎不由摸了摸鼻子。】'
        }
      ] : [
        {
          speaker: '旁白',
          avatar: '夜',
          avatarBg: '#2c3e50',
          focusPos: { x: 370, y: -250 },
          text: '“修炼归来一身疲惫，东北角偏房的窗纸透出暖黄烛火，门缝里飘出熟悉的温热水汽与淡淡草药香。萧炎下意识以为是自己备好的沐浴偏房，随手便推开了半掩的木门——”'
        },
        {
          speaker: '旁白',
          avatar: '雾',
          avatarBg: '#e17055',
          text: '“热雾如轻纱漫过青砖，暖黄烛火在紫檀屏风上摇曳出曼妙倩影。哗啦一声撩水轻响，屏风边随意搭着一袭绯红金纹劲装；水汽散开的刹那，修长笔直、匀称白皙的大长腿正轻搭在木桶边缘，晶莹水珠顺着紧致小腿与纤细脚踝缓缓滑落——那是整个萧家都无人能及的骄傲风姿。”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【脚步猛然僵在门槛边，呼吸一滞】“呃……这、这不是我的院子？！糟了，是刚回族的萧玉表姐！”'
        },
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          shake: 10,
          text: '【冷风灌入的瞬间，屏风后骤然溅起漫天水花！萧玉猛地回眸，湿漉漉的长发贴在雪白肩头与瞬间绯红的俏脸上，那双火辣明眸瞪得滚圆，一把扯过绯红丝袍掩住曼妙身段，反手抄起木瓢裹挟斗气劲风狠狠砸来！】“萧炎！！小时候偷摸本小姐大腿的账还没算清，如今你竟敢直接闯我浴房——给本小姐滚出去！！”',
          choices: [
            {
              label: '抬手稳稳接住木瓢，立刻闭眼后退关门致歉：“纯属走错院门，表姐恕罪！”',
              tag: '沉稳守礼 · 萧玉羁绊+10',
              action: 'xiaoyuBathPolite',
              nextDialogues: [
                {
                  speaker: '萧玉',
                  avatar: '玉',
                  avatarBg: '#e17055',
                  text: '【砰地一声将门栓死死插上，房内传来她慌乱穿衣与轻声跺脚的动静，隔了半晌才听见极低的一句羞恼嘀咕】“……算这小混蛋还有点良心，没敢多看……可还是好气啊！”'
                }
              ]
            },
            {
              label: '愣在原地脱口实话：“表姐别砸……你这双腿，确实比传闻里还好看……”',
              tag: '大胆撩拨 · 萧玉羁绊+18',
              action: 'xiaoyuBathPraise',
              nextDialogues: [
                {
                  speaker: '萧玉',
                  avatar: '玉',
                  avatarBg: '#e17055',
                  shake: 8,
                  text: '【俏脸瞬间烧得通红，一道带着兰香的斗气掌风隔着屏风把你连人带门轰退三步！】“萧！炎！你这不知死活的小色狼，今日之事敢传出去半句，本小姐打断你的腿！”【……只是紧闭的房门后，少女捂着发烫的脸颊，心跳却怎么也平复不下来。】'
                }
              ]
            },
            {
              label: '趁着水雾翻窗急溜，慌乱间却把怀里一只小瓷瓶落在了窗台上',
              tag: '狼狈留证 · 萧玉羁绊+14',
              action: 'xiaoyuBathBottle',
              nextDialogues: [
                {
                  speaker: '萧玉',
                  avatar: '玉',
                  avatarBg: '#e17055',
                  text: '【披衣追到窗边只见你一溜烟窜没了影，却瞥见窗台上遗落的一只温热小瓷瓶。她红着耳根把瓷瓶攥进掌心，咬牙切齿冷哼】“跑得倒快！连随身药瓶都落下了……哼，看本小姐回头怎么找你算账！”'
                }
              ]
            }
          ]
        }
      ]
    });
    if (bathDone) {
      const xiaoyuPlazaTalked = storyManager ? storyManager.hasFlag('xiaoyu_plaza_talked') : false;
      npcs.push({
        id: 'xiaoyu_plaza',
        name: arenaWon ? '萧玉（口硬心软）' : '萧玉（羞恼未消）',
        avatar: '玉',
        avatarBg: '#e17055',
        color: '#e17055',
        x: 315,
        y: -185,
        promptText: arenaWon ? '与表姐闲聊' : (xiaoyuPlazaTalked ? '再逗两句' : '硬着头皮搭话'),
        ambientBubble: dungeonCleared
          ? '明日招生校场见，不许迟到！'
          : arenaWon
            ? '哼，大比赢了也别太得意…'
            : (xiaoyuPlazaTalked ? '少在我眼前晃悠！' : '那小混蛋的眼神……真是气死我了！'),
        dialogues: dungeonCleared ? [
          {
            speaker: '萧玉',
            avatar: '玉',
            avatarBg: '#e17055',
            text: '【抱臂立于廊下，一袭高叉绯红劲装勾勒出修长身段，见你走近耳尖仍微微一红】“听说加列家彻底垮台了？明天城南校场【迦南学院招生】，本学姐先去替若琳导师搭把手，你小子记得早点过来！”'
          }
        ] : arenaWon ? [
          {
            speaker: '萧玉',
            avatar: '玉',
            avatarBg: '#e17055',
            text: '【抱着胳膊别过脸去，却藏不住眼底那一丝惊讶】“成人礼上倒真让你小子出尽了风头……不过别以为打赢萧宁就能目中无人！等迦南学院招生时，看本学姐怎么收拾你！”'
          }
        ] : xiaoyuPlazaTalked ? [
          {
            speaker: '萧玉',
            avatar: '玉',
            avatarBg: '#e17055',
            text: '【瞪了你一眼，耳尖却又不受控地泛红】“还杵在这里看什么看？赶紧修炼去，成人礼大比上要是丢了人，看我怎么笑话你！”'
          }
        ] : [
          {
            speaker: '萧玉',
            avatar: '玉',
            avatarBg: '#e17055',
            text: '【换好一袭收腰高叉绯红劲装，正抱臂立在廊下透气，修长双腿在长靴衬托下格外惹眼。见你走来，她耳尖瞬间又染上一层薄红，俏脸一沉】“你还敢往我面前凑？别以为刚回族我就不敢收拾你——等成人礼大比上，看你是不是还只会躲在薰儿背后！”'
          },
          {
            speaker: '萧炎',
            avatar: '炎',
            avatarBg: '#ff4757',
            text: '【轻咳一声移开目光，嘴角却忍不住微微一扬】“表姐放心，这次大比……一定不会让你失望。”'
          }
        ]
      });
    }
  }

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
        name: '正北大门 · 步入萧家迎客正堂 ▶',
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
        id: 'door_to_mountain_direct',
        name: '西北山径 · 前往萧家后山 ▶',
        x: -500,
        y: -150,
        radius: 34,
        targetScene: 'xiao_mountain',
        targetSpawn: { x: 0, y: 340 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_2_POST_DIVORCE,
        lockedReason: '云岚宗咄咄逼人，父亲在大堂一人支撑，请先去正堂解决退婚风波！'
      },
      {
        id: 'door_to_arena_direct',
        name: '东侧拱门 · 步入成人礼演武场 ▶',
        x: 500,
        y: 0,
        radius: 34,
        targetScene: 'xiao_arena',
        targetSpawn: { x: -380, y: 0 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_5_MARKET_TRADED,
        lockedReason: '成人礼大比尚未开启，请先前往乌坦城拍卖筑基灵液并提升修为！'
      },
      {
        id: 'door_to_wutan_gate',
        name: '萧家南大门 · 跨出萧府步入乌坦城主街 ▶',
        x: 0,
        y: 400,
        radius: 36,
        targetScene: 'wutan_street',
        targetSpawn: { x: 0, y: -320 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        lockedReason: '退婚后须先前往【萧家后山】平复心绪并拜师药老，再出萧家大门前往乌坦城采买药材！'
      },
      {
        id: 'door_to_estate_map',
        name: '府门驿道 · 打开双层地理舆图 🗺️',
        x: -500,
        y: 200,
        radius: 34,
        isExitToWorldMap: true,
        requirePhase: StoryPhase.PHASE_2_POST_DIVORCE,
        lockedReason: '云岚宗正在正堂逼婚，请先去迎客正堂解决退婚风波！'
      }
    ],
    props: [],
    spawns: [],
    onEnterCutscene: phase === StoryPhase.PHASE_0_PROLOGUE && !plazaIntroDone ? {
      onCompleteAction: 'markPlazaIntro',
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
