/**
 * 第一关：乌坦城风云·丰富剧情与多幕场景策划案 (数据驱动)
 * 包含：后山探索与薰儿对话、药鼎控火炼药互动、演武场石碑测试与对决、夜探坊市大战加列怒
 */
export const Stage1Data = {
  id: 'stage_1',
  title: '第一关：乌坦城风云',
  description: '从斗之气三段的天才陨落，到后山得遇名师、炼制灵液、演武场震惊全族，再到夜战斗师！',

  waves: [
    // === 第一幕：萧家后山·崖顶残阳 (非战斗探索与初醒) ===
    {
      waveIndex: 1,
      actTitle: '第一幕：萧家后山 · 崖顶残阳',
      objective: '走到悬崖边，与薰儿对话 (按 [F] 交互)',
      sceneTheme: 'mountain',
      npcs: [
        {
          id: 'xuner',
          name: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          color: '#2ed573',
          x: 180,
          y: -80,
          promptText: '对话',
          dialogues: [
            {
              speaker: '萧薰儿',
              avatar: '薰',
              avatarBg: '#2ed573',
              text: '“萧炎哥哥……大厅里的事，薰儿都听说了。纳兰家有眼无珠，你千万别往心里去。”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '“呵，三年了。从众星捧月的天才跌落成斗之力三段的废物，今天被人登门退婚，也是意料之中吧。”'
            },
            {
              speaker: '萧薰儿',
              avatar: '薰',
              avatarBg: '#2ed573',
              text: '“才不是！薰儿认识的萧炎哥哥，绝不会因为一纸休书就一蹶不振。你以前常说，三十年河东，三十年河西！”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '“薰儿，谢谢你……三年之约，我绝不会输！我先去击破前方的试炼木桩，宣泄下筋骨！”'
            }
          ]
        }
      ],
      spawns: [
        { type: 'dummy', x: -160, y: -40 },
        { type: 'dummy', x: -80, y: -100 }
      ],
      initialDialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“成人礼在即，斗之力却依然停滞在三段。纳兰嫣然那居高临下的眼神……我萧炎断然无法容忍！”'
        }
      ],
      onCompleteDialogues: [
        {
          speaker: '神秘笑声',
          avatar: '？',
          avatarBg: '#747d8c',
          text: '“嘿嘿嘿……小娃娃，拳法倒是有几分狠劲，可惜斗气虚浮，难成大器啊！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“是谁在暗处装神弄鬼？！出来！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“别找了，老夫就在你指间的黑色古戒里！三年来你辛辛苦苦修炼的斗气，全被老夫吸来温养残魂了，哈哈哈！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“老王八蛋！还我三年的青春与天才之名！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“莫慌！吃你三年斗气，老夫送你一场天大造化！随老夫入洞府，为师教你炼药！”'
        }
      ]
    },

    // === 第二幕：石洞密室·药鼎初鸣 (核心非战斗炼药玩法) ===
    {
      waveIndex: 2,
      actTitle: '第二幕：幽静石洞 · 药鼎初鸣',
      objective: '在药老指导下控火炼药，萃取【筑基灵液】！',
      sceneTheme: 'cave',
      triggerAlchemy: true, // 触发炼药交互小游戏
      initialDialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“炼药师乃斗气大陆最尊贵的职业。这是为师当年独创的【筑基灵液】，专为你如今闭塞的经脉量身定做！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“备好紫叶兰草与洗髓花！凝神！按住斗气输入温火，切忌过冷或过热，稳在绿色温区！”'
        }
      ],
      spawns: [], // 纯交互剧情幕
      onCompleteDialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“妙哉！头一次触碰药鼎就能萃取出九成纯度，你这灵魂感知力，果然是天生炼药的胚子！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“灵液入体，好狂暴温润的药力！堵塞三年的经脉……全通了！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#2ed573',
          text: '【神药淬体】你的斗之气连破四级，暴涨至【七段】！学会黄阶高级斗技：[Q] 吸掌、玄阶高级斗技：[E] 八极崩！'
        }
      ],
      unlockSkills: ['q', 'e'],
      updateDouqiText: '斗之气：七段'
    },

    // === 第三幕：萧家演武场·初试锋芒 ===
    {
      waveIndex: 3,
      actTitle: '第三幕：萧家演武场 · 震动全族',
      objective: '登上擂台，击碎萧宁的傲慢！',
      sceneTheme: 'arena',
      initialDialogues: [
        {
          speaker: '大长老',
          avatar: '老',
          avatarBg: '#57606f',
          text: '“下一位，萧炎！若再未能突破，按家族祖规，发配至边缘坊市打理杂务！”'
        },
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          text: '“萧炎，别上去丢人现眼了！薰儿妹妹不是你这种废物能配得上的，滚下演武台！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“萧宁表哥，谁是废物，打过才知道！”'
        }
      ],
      spawns: [
        { type: 'student', x: -160, y: -100 },
        { type: 'student', x: 160, y: -100 },
        { type: 'xiaoning', x: 0, y: -180 }
      ],
      onCompleteDialogues: [
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          text: '“咳……八极崩……八重暗劲！你竟能在近战中把暗劲打入我的骨髓……！”'
        },
        {
          speaker: '萧家众人',
          avatar: '众',
          avatarBg: '#57606f',
          text: '“天哪！一招击溃服用了增气丹的萧宁？！测验石碑闪金光了……斗之气九段！！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“干得漂亮！再传你一记范围轰飞绝技——玄阶中级【吹火掌】！”'
        }
      ],
      unlockSkills: ['r'],
      updateDouqiText: '斗之气：九段'
    },

    // === 第四幕：夜探坊市·激战加列怒 (关底首领战) ===
    {
      waveIndex: 4,
      actTitle: '第四幕：夜探坊市 · 绝杀斗师',
      objective: '突破加列家刀手与精锐弩手阵线，击杀霸体首领加列怒！',
      sceneTheme: 'nightMarket',
      initialDialogues: [
        {
          speaker: '加列怒',
          avatar: '怒',
          avatarBg: '#fc5c65',
          text: '“加列家族今夜就要吞下萧家坊市！藏头露尾的黑袍小儿，见识下一星斗师的真正斗气吧！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“炎儿小心！此人拥有斗气护体（霸体槽），吸掌无法撼动！先用吸掌清掉后排放冷箭的弩手，再用八极崩破他的霸体！”'
        }
      ],
      spawns: [
        { type: 'guard', x: -180, y: -130 },
        { type: 'guard', x: 180, y: -130 },
        { type: 'archer', x: -240, y: -240 },
        { type: 'archer', x: 240, y: -240 },
        { type: 'jialienu', x: 0, y: -200 }
      ],
      onCompleteDialogues: [
        {
          speaker: '加列怒',
          avatar: '怒',
          avatarBg: '#fc5c65',
          text: '“加列家族……绝不会放过你……噗！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“好弟子！越阶斩杀斗师！拿着这枚聚气散，回后山闭关，今夜一举晋升【一星斗者】！”'
        }
      ]
    }
  ]
};
