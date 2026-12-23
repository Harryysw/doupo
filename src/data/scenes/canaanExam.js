import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 8：迦南学院 · 乌坦城招生点（第一章终局）
 * - 萧玉经典浴桶误会互动选项（影响萧玉羁绊）
 * - 若琳导师【破水幕考校】机制：压制实力切磋，将气血削至 50% 或击破 2 次水幕霸体即算过关！
 */
export function getCanaanExamScene(storyManager) {
  const isGraduated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_8_ACADEMY_GRADUATED) : false;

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
    npcs: [
      {
        id: 'xiaoyu_exam',
        name: '萧玉 (迦南学姐)',
        avatar: '玉',
        avatarBg: '#e17055',
        color: '#fab1a0',
        x: -220,
        y: -220,
        promptText: '与表姐私下聊聊',
        isQuestTarget: !isGraduated,
        ambientBubble: '浴桶那件事敢说出去打断你的腿！',
        dialogues: [
          {
            speaker: '萧玉',
            avatar: '玉',
            avatarBg: '#e17055',
            text: '【一双修长笔直的大长腿微微交叠，俏脸忽然一红，压低声音咬牙道】“萧炎，我警告你！前些天你闯错后院浴桶那件事，敢说出去半个字，我打断你的腿！”',
            choices: [
              {
                label: '诚恳抱拳致歉：“当日纯属误闯，表姐放心，我绝口不提！”',
                tag: '诚恳致歉 · 萧玉羁绊+8',
                action: 'xiaoyuApologize',
                nextDialogues: [
                  {
                    speaker: '萧玉',
                    avatar: '玉',
                    avatarBg: '#e17055',
                    text: '【俏脸红晕稍褪，轻哼一声别过脸】“算你小子识相！……不过你倒也争气，一年后在迦南学院，可不许给本学姐丢人！”'
                  }
                ]
              },
              {
                label: '坏笑反客为主：“表姐放心，只是没想到昔日暴躁表姐脸红起来这么好看……”',
                tag: '暧昧调侃 · 萧玉羁绊+15',
                action: 'xiaoyuTease',
                nextDialogues: [
                  {
                    speaker: '萧玉',
                    avatar: '玉',
                    avatarBg: '#e17055',
                    text: '【耳根瞬间通红，气得跺脚却又拿这昔日弟弟没辙】“你、你这个小混蛋！少油嘴滑舌！一年后进了迦南学院，看我怎么收拾你！”'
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
        ambientBubble: isGraduated ? '一年后，在迦南学院等你哦。' : '萧炎哥哥加油破开水幕！',
        dialogues: [
          {
            speaker: '萧薰儿',
            avatar: '薰',
            avatarBg: '#2ed573',
            text: isGraduated
              ? '“萧炎哥哥，我在迦南学院等你。外出历练千万小心，莫要太拼命了。”'
              : '“萧炎哥哥放心去与若琳导师切磋吧！若琳导师说点到为止，只要击破她的水幕护体两次或压制至半血便算过关，薰儿就在台下看着你呢。”'
          }
        ]
      }
    ],
    doors: [
      {
        id: 'door_back_map',
        name: '返回乌坦城 · 打开地理全图 🗺️',
        x: 0,
        y: 350,
        radius: 36,
        isExitToWorldMap: true
      }
    ],
    props: [],
    spawns: isGraduated ? [] : [
      { type: 'ruolin', x: 0, y: -120 }
    ],
    isFinalBossZone: true,
    onEnterCutscene: !isGraduated ? {
      dialogues: [
        {
          speaker: '旁白',
          avatar: '引',
          avatarBg: '#2c3e50',
          focusPos: { x: 0, y: -160 },
          text: '“乌坦城东侧校场彩旗猎猎，大陆顶级学府【迦南学院】的招生帐前人头攒动。水蓝长裙的若琳导师与身姿高挑的萧玉并肩而立。”'
        },
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          focusPos: { x: -220, y: -220 },
          text: '“薰儿妹妹自然是轻松过关！至于你——萧炎，莫非真以为靠一年时间就能赶上学院门槛？”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: 200 },
          shake: 6,
          text: '【掌心微抬，属于一星斗者的青色斗气旋涡骤然荡开】“弟子萧炎，【一星斗者】，请导师考核！”'
        },
        {
          speaker: '萧玉',
          avatar: '玉',
          avatarBg: '#e17055',
          focusPos: { x: -220, y: -220 },
          shake: 6,
          text: '“十、十六岁不到的斗者？！你这小混蛋一年前不才斗之力三段吗？怎么可能……”'
        },
        {
          speaker: '若琳导师',
          avatar: '琳',
          avatarBg: '#0984e3',
          focusPos: { x: 0, y: -120 },
          text: '【美眸微亮，赞赏颔首】“年纪轻轻便已凝聚气旋，确是罕见奇才。听说你欲申请一年假期外出历练，后再入迦南学院？”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: 200 },
          text: '“正是。弟子背负三年之约，需往魔兽山脉生死磨砺。若导师应允，一年后我必准时前往学院报到！”'
        },
        {
          speaker: '若琳导师',
          avatar: '琳',
          avatarBg: '#0984e3',
          focusPos: { x: 0, y: -120 },
          text: '“好一个有魄力的少年！我将实力压制至斗师水准与你切磋——切磋点到为止，只要你能【击破我的水幕护体两次】或【将我压至半血以下】，这一年假期我便亲自为你签批！（提示：按 [X] 持握玄重尺重斩或用 [E] 八极崩破韧效率极高！）”'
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
        text: '【冷哼一声别过脸去，唇角却偷偷扬起一丝微不可察的弧度】“喂，小混蛋！出门在外别总惹祸，那双……咳，总之别让我等太久！”'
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
        text: '“嘿嘿，乌坦城的序幕已经落下。小家伙，接下来的魔兽山脉，才是你真正蜕变的开始！”'
      }
    ]
  };
}
