/**
 * 场景 1：萧家迎客正堂 (原著第二/三章·纳兰退婚与血书休书)
 */
export const SceneXiaoHall = {
  id: 'xiao_hall',
  name: '萧家正堂 · 纳兰退婚',
  sceneTheme: 'hall',
  bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
  obstacles: [
    { x: -200, y: -90, width: 36, height: 36, color: '#4b382a' },
    { x: 200, y: -90, width: 36, height: 36, color: '#4b382a' },
    { x: -200, y: 110, width: 36, height: 36, color: '#4b382a' },
    { x: 200, y: 110, width: 36, height: 36, color: '#4b382a' }
  ],
  npcs: [
    {
      id: 'nalan_hall',
      name: '纳兰嫣然',
      avatar: '嫣',
      avatarBg: '#3867d6',
      color: '#4b7bec',
      x: 0,
      y: -140,
      promptText: '对峙交锋',
      dialogues: [
        {
          speaker: '纳兰嫣然',
          avatar: '嫣',
          avatarBg: '#3867d6',
          text: '“萧炎，三年了，你斗气倒退止步三段，而我纳兰嫣然已拜入云岚宗宗主门下。你我已是云泥之别，这份婚约，作罢吧！”'
        },
        {
          speaker: '葛叶执事',
          avatar: '葛',
          avatarBg: '#57606f',
          text: '“萧族长，此乃我云岚宗名誉长老古河大师亲手炼制的四品聚气散，足以让萧家再添一位斗者！请放过嫣然小姐吧！”'
        },
        {
          speaker: '萧战',
          avatar: '战',
          avatarBg: '#eb4d4b',
          text: '【咔嚓！掌中茶杯生生捏为齑粉，杀气暴涌】“好一个云岚宗！当真以为我萧家软弱可欺不成？！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“父亲，不必动怒！为这等势力气坏身子，不值！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '【一把撕下青衫衣袖，咬破指尖，挥毫写下血书】“纳兰嫣然，今日不是你退我婚，而是我萧炎休你纳兰嫣然！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“三年之后，我萧炎必登云岚之巅！三十年河东，三十年河西，莫欺少年穷！！”'
        },
        {
          speaker: '纳兰嫣然',
          avatar: '嫣',
          avatarBg: '#3867d6',
          text: '【面色煞白，娇躯微颤】“好……很好！三年后云岚宗山门，我纳兰嫣然等你！”'
        }
      ],
      setFlagOnFinish: 'divorced_nalan'
    },
    {
      id: 'xiaozhan_hall',
      name: '父亲·萧战',
      avatar: '战',
      avatarBg: '#eb4d4b',
      color: '#eb4d4b',
      x: -140,
      y: -180,
      promptText: '交谈',
      dialogues: [
        {
          speaker: '萧战',
          avatar: '战',
          avatarBg: '#eb4d4b',
          text: '“炎儿，好一身硬骨头！不愧是我萧战的儿子！去后山透透气吧，有为父在，谁也休想踩萧家一脚！”'
        }
      ]
    }
  ],
  doors: [
    {
      id: 'door_back_plaza',
      name: '返回 · 萧家广场 ◀',
      x: 0,
      y: 270,
      radius: 30,
      targetScene: 'xiao_plaza',
      targetSpawn: { x: 0, y: -260 },
      requireFlag: 'divorced_nalan',
      lockedReason: '不可临阵退缩！请先走上前台直面纳兰嫣然与云岚宗执事！'
    }
  ],
  props: [],
  spawns: [],
  initialDialogues: [
    {
      speaker: '旁白',
      avatar: '引',
      avatarBg: '#2c3e50',
      text: '“踏入大厅，气氛剑拔弩张。上方主位，三位大长老面露贪婪盯着那枚聚气散，纳兰嫣然神色傲冷。”'
    }
  ]
};
