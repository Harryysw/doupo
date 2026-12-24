import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 8：迦南学院 · 乌坦城招生点（第一章终局）
 * - 进场为完全安全区：可先从容与薰儿、萧玉交谈，再主动找若琳导师报到申请【破水幕考校】
 * - 萧玉第三幕细腻线：精准承接第一幕月夜浴房的三种不同反应，并私下塞给萧炎【紫纹香囊 + 回春散】临行赠礼
 */
export function getCanaanExamScene(storyManager) {
  const isGraduated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_8_ACADEMY_GRADUATED) : false;
  const bathDone = storyManager ? storyManager.hasFlag('xiaoyu_bath_done') : false;
  const bathBottle = storyManager ? storyManager.hasFlag('xiaoyu_bath_bottle') : false;
  const bathPraise = storyManager ? storyManager.hasFlag('xiaoyu_bath_praise') : false;
  const giftReceived = storyManager ? storyManager.hasFlag('xiaoyu_gift_received') : false;
  const canaanIntroDone = storyManager ? storyManager.hasFlag('canaan_intro_done') : false;

  const xiaoyuOpeningText = bathBottle
    ? '【抱臂立在彩旗下，见你走近耳根一红，忽然从袖中摸出一只眼熟的小瓷瓶塞回你怀里，压低声音咬牙道】“诺！上次翻窗逃跑落在我窗台上的破瓶子，还你！敢把那晚的事说出去半个字，我打断你的腿！”'
    : bathPraise
      ? '【修长笔直的大长腿微微交叠，想起偏房里那句“表姐腿真白”，俏脸瞬间一热，压低声音凶巴巴警告】“萧炎，我警告你！偏房那晚的混账话你要敢传出去半个字，进了迦南学院本学姐天天找你算账！”'
      : bathDone
        ? '【俏脸泛起一抹淡红，轻哼一声别过脸去，压低声音道】“萧炎，偏房那晚虽说你小子还算识相没多看……但这件事必须烂在肚子里，不许跟任何人提起，听见没有！”'
        : '【一双修长笔直的大长腿微微交叠，俏脸微红却嘴硬地压低声音道】“萧炎，别以为突破了斗者就能目中无人！一年后进了迦南学院，本学姐照样管得住你！”';

  const npcs = [
    {
      id: 'xiaoyu_exam',
      name: '萧玉 (迦南学姐)',
      avatar: '玉',
      avatarBg: '#e17055',
      color: '#fab1a0',
      x: -220,
      y: -220,
      promptText: giftReceived ? '与表姐闲聊' : '与表姐私下聊聊',
      isQuestTarget: !giftReceived && !isGraduated,
      ambientBubble: giftReceived ? '出门在外别总惹祸…' : '喂，小混蛋，过来一下！',
      dialogues: giftReceived ? [
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          text: isGraduated
            ? '【抱臂轻哼，耳尖微红却藏不住关切】“既然已经拿了若琳导师的一年份假条，去魔兽山脉历练就机灵点，香囊戴好了——一年后迦南学院见，不许迟到！”'
            : '【把玩着衣角，别扭地轻哼一声】“香囊和回春散可别弄丢了！待会儿跟若琳导师切磋记得稳着点，别给咱们萧家丢脸！”'
        }
      ] : [
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          text: xiaoyuOpeningText,
          choices: [
            {
              label: '诚恳抱拳笑道：“表姐放心，当日纯属误会，我绝口不提！”',
              tag: '诚恳致歉 · 获赠紫纹香囊 · 羁绊+10',
              action: 'xiaoyuApologize',
              nextDialogues: [
                {
                  speaker: '萧玉',
                  avatar: '玉',
                  avatarBg: '#e17055',
                  text: '【俏脸红晕稍褪，哼了一声却飞快往你手里塞进一只带着淡淡兰香的【紫纹香囊】与一瓶【回春散】】“算你小子识相！听说你要去魔兽山脉历练……这安神香囊与丹药拿着防身，一年后在迦南学院不许迟到！”'
                }
              ]
            },
            {
              label: '坏笑压低声音：“表姐放心，我只悄悄记在心里——毕竟表姐脸红起来太好看了。”',
              tag: '暧昧调侃 · 获赠紫纹香囊 · 羁绊+18',
              action: 'xiaoyuTease',
              nextDialogues: [
                {
                  speaker: '萧玉',
                  avatar: '玉',
                  avatarBg: '#e17055',
                  text: '【耳根瞬间通红，气得跺脚却又拿这昔日弟弟毫无办法，把一只带着温热兰香的【紫纹香囊】与【回春散】硬塞进你怀里转身便走】“油嘴滑舌的小混蛋！拿去防身，在魔兽山脉要是敢缺胳膊少腿，看我怎么收拾你！”'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'xuner_exam',
      name: '萧薰儿',
      avatar: '薰',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: 220,
      y: -220,
      promptText: '临行叮嘱',
      ambientBubble: isGraduated ? '一年后，在迦南学院等你哦。' : '萧炎哥哥，考校前先调息好状态呀！',
      dialogues: [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: isGraduated
            ? '“萧炎哥哥，我在迦南学院等你。外出历练千万小心，莫要太拼命了。”'
            : '“萧炎哥哥别急，若琳导师就在校场中央等候报到呢。听说她的水幕护体会大幅卸去轻击劲力，记得背好玄重尺蓄力重斩，或者用右键精准弹反她凝出的水球，破幕事半功倍哦！”'
        }
      ]
    }
  ];

  // 未通过考校前，若琳导师以和蔼 NPC 姿态立于校场中央，由玩家主动对话选择开启考校！
  if (!isGraduated) {
    npcs.push({
      id: 'ruolin_npc',
      name: '若琳导师 (迦南学院)',
      avatar: '琳',
      avatarBg: '#0984e3',
      color: '#00a8ff',
      x: 0,
      y: -140,
      promptText: '上前报到 · 申请破水幕考校',
      isQuestTarget: true,
      ambientBubble: '乌坦城竟藏着如此年轻的斗者？',
      dialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          shake: 6,
          text: '【抱拳行礼，掌心微抬，属于一星斗者的青色斗气旋涡骤然荡开】“弟子萧炎，【一星斗者】，前来报到——并恳请导师准予一年假期，往魔兽山脉生死历练！”'
        },
        {
          speaker: '若琳导师',
          avatar: '琳',
          avatarBg: '#0984e3',
          focusPos: { x: 0, y: -140 },
          text: '【美眸微亮，赞赏颔首】“年纪轻轻便已凝聚气旋，确是罕见奇才。既然你要申请一年假期，我便将实力压制至斗师水准与你切磋——切磋点到为止，只要你能【击破我的水幕护体两次】或【将我压至半血以下】，这一年假条我便亲自为你签批。准备好了么？”',
          choices: [
            {
              label: '“晚辈已准备妥当，请若琳导师赐教！”',
              tag: '正式开战 · 破水幕考校',
              action: 'startRuolinExam',
              nextDialogues: [
                {
                  speaker: '若琳导师',
                  avatar: '琳',
                  avatarBg: '#0984e3',
                  shake: 8,
                  text: '【盈盈一笑，水蓝色斗气化作湛蓝水幕环绕周身】“好魄力！那便接招吧——（提示：水幕可减免轻击，请用长按左键重斩、引爆暗劲，或右键完美弹反追踪水球来破幕！）”'
                }
              ]
            },
            {
              label: '“请导师稍候片刻，晚辈先与薰儿和表姐说几句话。”',
              tag: '暂缓开战 · 自由探索',
              action: 'waitRuolinExam',
              nextDialogues: [
                {
                  speaker: '若琳导师',
                  avatar: '琳',
                  avatarBg: '#0984e3',
                  text: '【温婉颔首】“无妨，你先与家人叙旧调息，准备妥当了随时来寻我便是。”'
                }
              ]
            }
          ]
        }
      ]
    });
  }

  return {
    id: 'canaan_exam',
    name: '迦南学院 · 乌坦城招生点',
    sceneTheme: 'arena',
    defaultSpawn: { x: 0, y: 240 },
    bounds: { minX: -560, maxX: 560, minY: -400, maxY: 400 },
    obstacles: [
      { x: -340, y: -120, width: 36, height: 140, color: '#2980b9' },
      { x: 340, y: -120, width: 36, height: 140, color: '#2980b9' }
    ],
    npcs,
    doors: [
      {
        id: 'door_back_street',
        name: '校场大门 · 返回乌坦城主街 ◀',
        x: 0,
        y: 350,
        radius: 36,
        targetScene: 'wutan_street',
        targetSpawn: { x: 0, y: 310 },
        isExitToWorldMap: false
      },
      {
        id: 'door_back_map',
        name: '校场驿站 · 打开乌坦城双层舆图 🗺️',
        x: -420,
        y: 300,
        radius: 34,
        isExitToWorldMap: true
      }
    ],
    props: [],
    // 进校场不直接刷敌对 Boss，待玩家主动找若琳导师对话确认后再正式展开水幕开战
    spawns: [],
    isFinalBossZone: true,
    onEnterCutscene: !isGraduated && !canaanIntroDone ? {
      onCompleteAction: 'markCanaanIntro',
      dialogues: [
        {
          speaker: '旁白',
          avatar: '引',
          avatarBg: '#2c3e50',
          focusPos: { x: 0, y: -160 },
          text: '“乌坦城东侧校场彩旗猎猎，大陆顶级学府【迦南学院】的招生帐前人头攒动。水蓝长裙的若琳导师正立于校场中央，萧玉与薰儿则在两侧等候。”'
        },
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          focusPos: { x: 220, y: -220 },
          text: '“萧炎哥哥来啦！先别急着开考，表姐那边好像有话想私下跟你说呢；聊完后再去校场中央找【若琳导师】报到考校吧。”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '若琳导师',
        avatar: '琳',
        avatarBg: '#0984e3',
        focusPos: { x: 0, y: -120 },
        text: '【水幕碎裂，抬手抚去衣襟微尘，眼中惊艳之色毫不掩饰】“好一记【八极崩】与【玄重尺】重斩！小小年纪实战意识竟如此老辣。这枚【迦南学院录取玉牌】归你了，一年假期我准了！”'
      },
      {
        speaker: '萧玉',
        avatar: '玉',
        avatarBg: '#e17055',
        focusPos: { x: -220, y: -220 },
        text: '【冷哼一声别过脸去，唇角却偷偷扬起一丝微不可察的弧度】“喂，小混蛋！出门在外别总惹祸，那只香囊戴好了……总之别让我等太久！”'
      },
      {
        speaker: '萧薰儿',
        avatar: '薰',
        avatarBg: '#2ed573',
        focusPos: { x: 220, y: -220 },
        text: '【淡淡瞥了面红耳赤的萧玉一眼，浅笑温声】“萧炎哥哥，薰儿先随导师前往迦南学院。一年之后，我们在内院外再重逢，你可不许迟到呀。”'
      },
      {
        speaker: '萧战',
        avatar: '战',
        avatarBg: '#eb4d4b',
        text: '“炎儿，雏鹰终须展翅。乌坦城太小，装不下我儿的抱负。去吧，萧家永远是你最坚实的后盾！”'
      },
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        shake: 10,
        text: '【重重拜别父亲与薰儿，转身背负漆黑玄重尺大步迈出乌坦城门，迎着朝阳望向苍莽远山】“魔兽山脉，三年之约……萧炎，来了！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“桀桀，第一章【乌坦城篇】圆满落幕！接下来的魔兽山脉与云岚宗三年之约，才是真正的强者之路！”'
      }
    ]
  };
}
