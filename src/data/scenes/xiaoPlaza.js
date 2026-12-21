/**
 * 场景 0：萧家测验广场 (原著第一章·经典开幕)
 */
export const SceneXiaoPlaza = {
  id: 'xiao_plaza',
  name: '萧家广场 · 测验魔石碑',
  sceneTheme: 'hall',
  bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
  obstacles: [
    // 广场石柱与石栏
    { x: -280, y: -180, width: 36, height: 36, color: '#4b382a' },
    { x: 280, y: -180, width: 36, height: 36, color: '#4b382a' },
    { x: -280, y: 160, width: 36, height: 36, color: '#4b382a' },
    { x: 280, y: 160, width: 36, height: 36, color: '#4b382a' }
  ],
  npcs: [
    {
      id: 'test_stone_prologue',
      name: '测验魔石碑',
      avatar: '碑',
      avatarBg: '#f39c12',
      color: '#f1c40f',
      x: 0,
      y: -160,
      promptText: '手抚石碑测试',
      dialogues: [
        {
          speaker: '中年测验员',
          avatar: '考',
          avatarBg: '#57606f',
          text: '“看清楚了！魔石碑验明——【斗之力，三段！】级别：低级！”'
        },
        {
          speaker: '围观族人甲',
          avatar: '众',
          avatarBg: '#353b48',
          text: '“唉，果然还是三段啊。昔日十一岁突破斗者的绝顶天才，如今彻底沦为族中笑柄喽！”'
        },
        {
          speaker: '萧媚表妹',
          avatar: '媚',
          avatarBg: '#e84393',
          text: '“萧炎表哥……我已经突破到斗之气七段了。往后，咱们还是少来往些吧。”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【指甲深陷掌心，血丝渗出】“三年来，苦修得来的斗气总会诡异蒸发……人情冷暖，不过如此！”'
        }
      ]
    },
    {
      id: 'xuner_plaza',
      name: '萧薰儿',
      avatar: '薰',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: 140,
      y: -140,
      promptText: '交谈',
      dialogues: [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '【一袭紫裙，绝美脱俗】“萧炎哥哥……以前薰儿落魄时，你常说‘心若在，天不绝’。在薰儿眼中，你终有乘风破浪的那一天！”'
        },
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '“方才正堂传来动静，云岚宗的大人物纳兰嫣然与葛叶执事登门了，父亲面色不善，你快去迎客厅看看吧！”'
        }
      ]
    }
  ],
  doors: [
    {
      id: 'door_to_hall',
      name: '步入 · 迎客正堂大门 ▶',
      x: 0,
      y: -340,
      radius: 30,
      targetScene: 'xiao_hall',
      targetSpawn: { x: 0, y: 220 },
      requireFlag: 'tested_stone',
      lockedReason: '请先到中央魔石碑前进行斗气测验，完成开场仪式！'
    },
    {
      id: 'door_to_mountain',
      name: '通往 · 萧家后山幽谷 ▶',
      x: 0,
      y: 350,
      radius: 30,
      targetScene: 'xiao_mountain',
      targetSpawn: { x: 0, y: -380 },
      requireFlag: 'divorced_nalan',
      lockedReason: '云岚宗咄咄逼人，父亲在大堂支撑，请先去正堂解决退婚风波！'
    }
  ],
  props: [],
  spawns: [],
  initialDialogues: [
    {
      speaker: '旁白',
      avatar: '引',
      avatarBg: '#2c3e50',
      text: '“乌坦城，萧家广场。今日乃家族例行斗气考核，数百名族人聚集在巨大的测验魔石碑前。”'
    },
    {
      speaker: '萧炎',
      avatar: '炎',
      avatarBg: '#ff4757',
      text: '“轮到我了么……走向中央石碑，看看命运今日会给我怎样的嘲弄吧。”'
    }
  ]
};
