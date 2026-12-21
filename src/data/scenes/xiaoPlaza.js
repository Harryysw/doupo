/**
 * 场景 0：萧家测验广场 (原著第一章·全人物群像与魔石碑测试)
 */
export const SceneXiaoPlaza = {
  id: 'xiao_plaza',
  name: '萧家广场 · 测验魔石碑',
  sceneTheme: 'hall',
  bounds: { minX: -600, maxX: 600, minY: -450, maxY: 450 },
  obstacles: [
    { x: -300, y: -200, width: 36, height: 36, color: '#4b382a' },
    { x: 300, y: -200, width: 36, height: 36, color: '#4b382a' },
    { x: -300, y: 180, width: 36, height: 36, color: '#4b382a' },
    { x: 300, y: 180, width: 36, height: 36, color: '#4b382a' }
  ],
  npcs: [
    // 1. 中年测验员 (伫立在石碑旁)
    {
      id: 'tester_man',
      name: '冷酷测验员',
      avatar: '考',
      avatarBg: '#57606f',
      color: '#718093',
      x: -60,
      y: -170,
      promptText: '接受测验',
      dialogues: [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          text: '“下一个，萧炎！磨蹭什么呢？全族数百位子弟都看着呢，速速上前来手按魔石！”'
        }
      ]
    },
    // 2. 测验魔石碑
    {
      id: 'test_stone_prologue',
      name: '漆黑测验魔石碑',
      avatar: '碑',
      avatarBg: '#f39c12',
      color: '#f1c40f',
      x: 0,
      y: -170,
      promptText: '手抚魔石注入斗气',
      dialogues: [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          text: '【瞥了一眼石碑上的五个刺目大字，漠然高声宣布】——“【斗之力，三段！】级别：低级！”'
        },
        {
          speaker: '全场喧哗',
          avatar: '众',
          avatarBg: '#353b48',
          text: '“哄——！哈哈，我就说吧，这大天才这一年果然还在原地踏步！”'
        },
        {
          speaker: '族中少年甲',
          avatar: '甲',
          avatarBg: '#2f3542',
          text: '“嘿嘿，族中大批资源砸在他身上，如今看来真是浪费！换成我早就没脸待在家族了！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【指甲深陷掌心，殷红血丝溢出】“三段……果然又是三段！三年前我辛辛苦苦修炼的气旋，究竟去哪了？！”'
        }
      ]
    },
    // 3. 萧媚表妹 (众星捧月)
    {
      id: 'xiaomei_plaza',
      name: '萧媚 (七段表妹)',
      avatar: '媚',
      avatarBg: '#e84393',
      color: '#fd79a8',
      x: -240,
      y: -80,
      promptText: '打个招呼',
      dialogues: [
        {
          speaker: '萧媚',
          avatar: '媚',
          avatarBg: '#e84393',
          text: '【眼神漠然微抬着下巴，像对待陌生人一般】“萧炎表哥……我如今已是斗之气七段的高级学员了。族里长辈说了，往后少跟你来往，你别怨我。”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“呵……当年一口一个‘萧炎哥哥’跟在身后，如今见我落魄，避之唯恐不及。这人情冷暖，我萧炎算是看透了！”'
        }
      ]
    },
    // 4. 围观族人群像乙
    {
      id: 'clansman_b',
      name: '萧克 (同辈看客)',
      avatar: '克',
      avatarBg: '#6c5ce7',
      color: '#a29bfe',
      x: -180,
      y: 100,
      promptText: '搭话',
      dialogues: [
        {
          speaker: '萧克',
          avatar: '克',
          avatarBg: '#6c5ce7',
          text: '“萧炎，别在这丢人现眼了！正堂迎客大厅有云岚宗的大人物纳兰小姐登门，据说带着极其珍贵的丹药呢！”'
        }
      ]
    },
    // 5. 萧薰儿 (青莲绝世，树荫等候)
    {
      id: 'xuner_plaza',
      name: '萧薰儿',
      avatar: '薰',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: 240,
      y: -100,
      promptText: '温情对话',
      dialogues: [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '【一袭紫裙微摆，莲步轻移走向少年】“萧炎哥哥，以前薰儿弱小时你曾对我说过：‘跌倒了并不可怕，可怕的是爬不起来的心’。”'
        },
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '“在薰儿心中，谁也比不上那个敢与天地争锋的萧炎哥哥！迎客正堂有些不对劲，纳兰嫣然来势汹汹，哥哥快去看看父亲吧！”'
        }
      ]
    }
  ],
  doors: [
    {
      id: 'door_to_hall',
      name: '推门 · 步入迎客正堂 ▶',
      x: 0,
      y: -390,
      radius: 32,
      targetScene: 'xiao_hall',
      targetSpawn: { x: 0, y: 220 },
      requireFlag: 'tested_stone',
      lockedReason: '请先走向中央魔石碑完成斗气测验，直面家族考核！'
    },
    {
      id: 'door_to_mountain',
      name: '通往 · 萧家后山幽谷 ▶',
      x: 0,
      y: 400,
      radius: 32,
      targetScene: 'xiao_mountain',
      targetSpawn: { x: 0, y: -380 },
      requireFlag: 'divorced_nalan',
      lockedReason: '正堂云岚宗势大，父亲正在一人苦撑，请先穿过北门去正堂解决退婚！'
    }
  ],
  props: [],
  spawns: [],
  initialDialogues: [
    {
      speaker: '旁白',
      avatar: '引',
      avatarBg: '#2c3e50',
      text: '“加玛帝国乌坦城，萧家广场。巨大的黑色魔石碑耸立在中央，数百名族人聚集在侧，一年一度的斗气测验正在进行……”'
    },
    {
      speaker: '中年测验员',
      avatar: '考',
      avatarBg: '#57606f',
      text: '“下一位，萧炎！”'
    }
  ]
};
