/**
 * 第一关：乌坦城风云·五大可探索区域详细数据配置 (Stage 1 Deep RPG Configuration)
 */
export const Stage1Data = {
  id: 'stage_1',
  title: '第一关：乌坦城风云',

  zones: [
    // ==========================================
    // 区域 0：萧家迎客厅 · 纳兰退婚
    // ==========================================
    {
      zoneIndex: 0,
      actTitle: '第一幕：萧家迎客厅 · 纳兰退婚',
      objective: '走上前台，直面纳兰嫣然与云岚宗执事 (按 [F] 交互)',
      sceneTheme: 'hall',
      bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
      obstacles: [
        // 大厅立柱
        { x: -220, y: -90, width: 36, height: 36, color: '#4b382a' },
        { x: 220, y: -90, width: 36, height: 36, color: '#4b382a' },
        { x: -220, y: 110, width: 36, height: 36, color: '#4b382a' },
        { x: 220, y: 110, width: 36, height: 36, color: '#4b382a' }
      ],
      npcs: [
        {
          id: 'nalan',
          name: '纳兰嫣然',
          avatar: '嫣',
          avatarBg: '#3867d6',
          color: '#4b7bec',
          x: 0,
          y: -140,
          promptText: '对话',
          dialogues: [
            {
              speaker: '纳兰嫣然',
              avatar: '嫣',
              avatarBg: '#3867d6',
              text: '“萧炎，三年了，你斗气倒退止步三段，而我已是云岚宗宗主亲传弟子。强扭的瓜不甜，这份婚约，作罢吧！”'
            },
            {
              speaker: '葛叶',
              avatar: '葛',
              avatarBg: '#57606f',
              text: '“萧族长，此乃聚气散，足以补偿萧家颜面。请自重！”'
            },
            {
              speaker: '萧战',
              avatar: '战',
              avatarBg: '#eb4d4b',
              text: '“你们……欺人太甚！当真以为我萧家无人了么？！”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '“父亲，不必动怒！纳兰小姐，今日不是你退我婚，而是我萧炎休你！”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '【撕裂衣袖，血书立誓】“三年之后，我萧炎必登云岚山之巅！三十年河东，三十年河西，莫欺少年穷！！”'
            }
          ]
        },
        {
          id: 'xiaozhan',
          name: '父亲·萧战',
          avatar: '战',
          avatarBg: '#eb4d4b',
          color: '#eb4d4b',
          x: -120,
          y: -180,
          promptText: '交谈',
          dialogues: [
            {
              speaker: '萧战',
              avatar: '战',
              avatarBg: '#eb4d4b',
              text: '“炎儿，好气魄！我萧战的儿子，绝不会屈膝认输！去后山静修吧，萧家有为父在，天塌不下来！”'
            }
          ]
        }
      ],
      props: [
        { propType: 'portal', x: 0, y: 260, name: '前往后山幽谷 ▶', targetZone: 1 }
      ],
      spawns: [],
      initialDialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“大厅内气氛压抑，父亲面色铁青……云岚宗的人，终于来者不善了么？”'
        }
      ]
    },

    // ==========================================
    // 区域 1：萧家后山幽谷 · 采药与石洞
    // ==========================================
    {
      zoneIndex: 1,
      actTitle: '第二幕：后山幽谷 · 药香与暗伏',
      objective: '与悬崖边的薰儿对话，采集药草，清理后山赤尾狼',
      sceneTheme: 'mountain',
      bounds: { minX: -650, maxX: 650, minY: -480, maxY: 480 },
      obstacles: [
        { x: -300, y: -200, width: 80, height: 60, color: '#3d4b3e' }, // 青石
        { x: 320, y: -180, width: 70, height: 70, color: '#3d4b3e' },
        { x: -180, y: 240, width: 140, height: 30, color: '#2f3b30' }, // 木栅栏
        { x: 200, y: 240, width: 140, height: 30, color: '#2f3b30' }
      ],
      npcs: [
        {
          id: 'xuner',
          name: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          color: '#2ed573',
          x: 280,
          y: -280,
          promptText: '倾诉',
          dialogues: [
            {
              speaker: '萧薰儿',
              avatar: '薰',
              avatarBg: '#2ed573',
              text: '“萧炎哥哥，大厅的事薰儿都知道了。不管纳兰家如何看你，在薰儿心中，你永远是那个不可战胜的天才！”'
            },
            {
              speaker: '萧炎',
              avatar: '炎',
              avatarBg: '#ff4757',
              text: '“薰儿，放心吧！三年之约，我定会堂堂正正站在云岚山巅！我先在后山采集药材，磨砺一番！”'
            }
          ]
        }
      ],
      props: [
        { propType: 'herb', itemId: 'herb_ziye', name: '紫叶兰草', x: -420, y: -120 },
        { propType: 'herb', itemId: 'herb_ziye', name: '紫叶兰草', x: -340, y: 160 },
        { propType: 'herb', itemId: 'herb_xisui', name: '洗髓花', x: 420, y: 80 },
        { propType: 'crate', dropItem: 'coin', x: -160, y: -320 },
        { propType: 'crate', dropItem: 'potion_hp', x: 180, y: -340 },
        { propType: 'portal', x: 0, y: 400, name: '踏入隐秘石洞 ▶', targetZone: 2 }
      ],
      spawns: [
        { type: 'wolf', x: -240, y: -50 },
        { type: 'wolf', x: 260, y: -30 },
        { type: 'dummy', x: -80, y: -180 }
      ],
      initialDialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“后山林深幽静，先与悬崖边的薰儿打个招呼，顺便采摘些草药防备野兽！”'
        }
      ]
    },

    // ==========================================
    // 区域 2：幽静石洞 · 药鼎初鸣 (互动炼药)
    // ==========================================
    {
      zoneIndex: 2,
      actTitle: '第三幕：幽静石洞 · 灵液初成',
      objective: '在药老指导下控火炼药，萃取【筑基灵液】！',
      sceneTheme: 'cave',
      bounds: { minX: -420, maxX: 420, minY: -320, maxY: 320 },
      obstacles: [
        { x: -180, y: -100, width: 45, height: 45, color: '#1f2438' },
        { x: 180, y: -100, width: 45, height: 45, color: '#1f2438' }
      ],
      npcs: [
        {
          id: 'yaolao',
          name: '药老 (灵魂体)',
          avatar: '药',
          avatarBg: '#3742fa',
          color: '#70a1ff',
          x: 0,
          y: -120,
          promptText: '请教炼药',
          dialogues: [
            {
              speaker: '药老',
              avatar: '药',
              avatarBg: '#3742fa',
              text: '“小家伙，准备好将采集的紫叶兰草与洗髓花投入药鼎了吗？为师亲自传你控火之法！”'
            }
          ]
        }
      ],
      props: [
        { propType: 'portal', x: 0, y: 240, name: '出山 · 前往乌坦城坊市 ▶', targetZone: 3 }
      ],
      triggerAlchemy: true,
      spawns: [],
      initialDialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“吃你三年斗气，老夫送你一场天大造化！将方才采摘的草药投入黑魔鼎，凝神催火！”'
        }
      ],
      onCompleteDialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“哈哈！第一次控火便能将纯度提炼至九成！服下此液，重铸你的经脉！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#2ed573',
          text: '【药力灌体】斗之气狂飙至【七段】！成功解锁：[Q] 吸掌、[E] 八极崩！'
        }
      ],
      unlockSkills: ['q', 'e'],
      updateDouqiText: '斗之气：七段'
    },

    // ==========================================
    // 区域 3：乌坦城坊市与米特尔拍卖场 · 黑袍敛财
    // ==========================================
    {
      zoneIndex: 3,
      actTitle: '第四幕：乌坦城坊市 · 拍卖行暗流',
      objective: '身披黑袍，前往米特尔拍卖场找首席拍卖师雅妃出售灵液',
      sceneTheme: 'nightMarket',
      bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
      obstacles: [
        { x: -240, y: -160, width: 120, height: 40, color: '#353b48' }, // 摊位
        { x: 240, y: -160, width: 120, height: 40, color: '#353b48' },
        { x: -240, y: 120, width: 120, height: 40, color: '#353b48' },
        { x: 240, y: 120, width: 120, height: 40, color: '#353b48' }
      ],
      npcs: [
        {
          id: 'yafei',
          name: '雅妃 (首席拍卖师)',
          avatar: '雅',
          avatarBg: '#e84118',
          color: '#e84118',
          x: 0,
          y: -240,
          promptText: '交易灵液',
          dialogues: [
            {
              speaker: '雅妃',
              avatar: '雅',
              avatarBg: '#e84118',
              text: '“这位黑袍先生，您带来的竟是能让斗之力加速凝聚的灵液？谷尼大师鉴别后确认为极品！”'
            },
            {
              speaker: '萧炎(压低嗓音)',
              avatar: '炎',
              avatarBg: '#2f3542',
              text: '“能卖多少？”'
            },
            {
              speaker: '雅妃',
              avatar: '雅',
              avatarBg: '#e84118',
              text: '“米特尔拍卖行当场以 300 金币全数收购，并奉上两枚特制【回春散】赠与贵客！”'
            },
            {
              speaker: '系统提示',
              avatar: '★',
              avatarBg: '#ffa502',
              text: '获得【300金币】与【2瓶回春散】！按 [1] 键可在血量不足时快捷饮用回血！'
            }
          ]
        }
      ],
      props: [
        { propType: 'crate', dropItem: 'coin', x: -380, y: -20 },
        { propType: 'crate', dropItem: 'potion_hp', x: 380, y: -20 },
        { propType: 'portal', x: 0, y: 320, name: '前往家族成人礼演武台 ▶', targetZone: 4 }
      ],
      spawns: [],
      initialDialogues: [
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“黑袍加身，气机隐匿。先去找雅妃将剩余灵液换成金币与疗伤丹药，准备家族成人大比！”'
        }
      ]
    },

    // ==========================================
    // 区域 4：成人礼演武台 · 初显峥嵘
    // ==========================================
    {
      zoneIndex: 4,
      actTitle: '第五幕：萧家演武场 · 震动全族',
      objective: '在石碑前检验实力，击溃挑衅的天骄萧宁！',
      sceneTheme: 'arena',
      bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
      obstacles: [
        { x: -380, y: 0, width: 24, height: 380, color: '#c0392b' }, // 擂台红绳围栏
        { x: 380, y: 0, width: 24, height: 380, color: '#c0392b' }
      ],
      npcs: [
        {
          id: 'test_stone',
          name: '测验魔石碑',
          avatar: '碑',
          avatarBg: '#f39c12',
          color: '#f1c40f',
          x: -200,
          y: -220,
          promptText: '手抚魔石',
          dialogues: [
            {
              speaker: '测验魔石碑',
              avatar: '碑',
              avatarBg: '#f39c12',
              text: '【金光大放，璀璨炫目】五个金光大字浮现——“斗之气：七段！级别：高级！”'
            },
            {
              speaker: '萧家众人',
              avatar: '众',
              avatarBg: '#57606f',
              text: '“哗——！一年时间从三段连跳四段？！这怎么可能？昔日的天才真的苏醒了！”'
            }
          ]
        }
      ],
      props: [
        { propType: 'portal', x: 0, y: 320, name: '追踪加列家恶徒 · 夜袭仓库 ▶', targetZone: 5 }
      ],
      spawns: [
        { type: 'student', x: -160, y: -60 },
        { type: 'student', x: 160, y: -60 },
        { type: 'xiaoning', x: 0, y: -160 }
      ],
      initialDialogues: [
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          text: '“萧炎！别以为耍什么把戏就能瞒过众人，薰儿妹妹岂是你能染指的？接我木石拳！”'
        }
      ],
      onCompleteDialogues: [
        {
          speaker: '萧宁',
          avatar: '宁',
          avatarBg: '#8854d0',
          text: '“噗……八重暗劲！你竟能在近战中把暗劲打入我的骨髓……！”'
        },
        {
          speaker: '系统提示',
          avatar: '★',
          avatarBg: '#2ed573',
          text: '【威震全族】击败萧宁，斗之气破关晋升【九段】！领悟玄阶中级群攻斗技：[R] 吹火掌！'
        }
      ],
      unlockSkills: ['r'],
      updateDouqiText: '斗之气：九段'
    },

    // ==========================================
    // 区域 5：加列家族暗牢仓库 · 决战加列怒
    // ==========================================
    {
      zoneIndex: 5,
      actTitle: '第六幕：加列暗牢仓库 · 绝杀斗师',
      objective: '突破加列家刀手与精锐弩手阵线，击杀霸体首领加列怒！',
      sceneTheme: 'dungeon',
      bounds: { minX: -650, maxX: 650, minY: -500, maxY: 500 },
      obstacles: [
        { x: -240, y: -160, width: 40, height: 160, color: '#2c3e50' }, // 仓库走廊铁栅栏
        { x: 240, y: -160, width: 40, height: 160, color: '#2c3e50' },
        { x: 0, y: 80, width: 220, height: 40, color: '#2c3e50' } // 掩体
      ],
      npcs: [],
      props: [
        { propType: 'crate', dropItem: 'potion_hp', x: -420, y: -300 },
        { propType: 'crate', dropItem: 'coin', x: 420, y: -300 },
        { propType: 'crate', dropItem: 'coin', x: -420, y: 300 },
        { propType: 'crate', dropItem: 'potion_hp', x: 420, y: 300 }
      ],
      spawns: [
        { type: 'guard', x: -200, y: -180 },
        { type: 'guard', x: 200, y: -180 },
        { type: 'archer', x: -320, y: -340 },
        { type: 'archer', x: 320, y: -340 },
        { type: 'jialienu', x: 0, y: -260 }
      ],
      initialDialogues: [
        {
          speaker: '加列怒',
          avatar: '怒',
          avatarBg: '#fc5c65',
          text: '“萧家的小崽子，竟敢只身闯入加列家族的重地！吃老夫一记裂地震击！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“炎儿，利用掩体躲避暗箭！注意他脚下的震击红圈，用八极崩破掉他的霸体护甲！”'
        }
      ],
      onCompleteDialogues: [
        {
          speaker: '加列怒',
          avatar: '怒',
          avatarBg: '#fc5c65',
          text: '“霸体被破……暗劲入髓……加列家族……绝不会放过你……！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“痛快！强敌已除，加列家族彻底溃败！炎儿，纳气入体，聚气成旋，今夜便让你登上【一星斗者】！”'
        }
      ]
    }
  ]
};
