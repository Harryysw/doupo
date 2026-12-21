/**
 * 场景 4：乌坦城主街道 (大场景 Hub · 坊市喧嚣与拍卖行入口)
 */
export const SceneWutanStreet = {
  id: 'wutan_street',
  name: '乌坦城 · 喧嚣坊市街道',
  sceneTheme: 'nightMarket',
  bounds: { minX: -600, maxX: 600, minY: -450, maxY: 450 },
  obstacles: [
    { x: -260, y: -160, width: 140, height: 45, color: '#353b48' }, // 货摊
    { x: 260, y: -160, width: 140, height: 45, color: '#353b48' },
    { x: -260, y: 160, width: 140, height: 45, color: '#353b48' },
    { x: 260, y: 160, width: 140, height: 45, color: '#353b48' }
  ],
  npcs: [
    {
      id: 'passerby',
      name: '坊市茶摊老伯',
      avatar: '茶',
      avatarBg: '#7f8c8d',
      color: '#bdc3c7',
      x: -120,
      y: -140,
      promptText: '打听消息',
      dialogues: [
        {
          speaker: '茶摊老伯',
          avatar: '茶',
          avatarBg: '#7f8c8d',
          text: '“听说今日米特尔拍卖场又来了大人物，首席拍卖师雅妃小姐亲自出场坐镇呢！”'
        },
        {
          speaker: '茶摊老伯',
          avatar: '茶',
          avatarBg: '#7f8c8d',
          text: '“街道东侧那栋金碧辉煌的高楼就是拍卖行，客官若是身揣宝物，不妨去碰碰运气！”'
        }
      ]
    }
  ],
  props: [
    { propType: 'crate', dropItem: 'coin', x: -420, y: -40 },
    { propType: 'crate', dropItem: 'potion_hp', x: 420, y: -40 }
  ],
  doors: [
    {
      id: 'door_back_cave',
      name: '返回 · 后山溶洞密道 ◀',
      x: 0,
      y: -400,
      radius: 30,
      targetScene: 'xiao_cave',
      targetSpawn: { x: 0, y: 200 }
    },
    {
      id: 'door_to_auction',
      name: '推门 · 步入米特尔拍卖行内厅 ▶',
      x: 480,
      y: 0,
      radius: 32,
      targetScene: 'wutan_auction',
      targetSpawn: { x: -300, y: 0 }
    },
    {
      id: 'door_to_arena',
      name: '南下 · 前往萧家成人大比演武台 ▶',
      x: 0,
      y: 400,
      radius: 32,
      targetScene: 'xiao_arena',
      targetSpawn: { x: 0, y: -280 },
      requireFlag: 'traded_with_yafei',
      lockedReason: '家族成人礼大比在即，请先到米特尔拍卖行将灵液换取金币与救命丹药！'
    }
  ],
  spawns: [],
  initialDialogues: [
    {
      speaker: '萧炎(黑袍加身)',
      avatar: '炎',
      avatarBg: '#2f3542',
      text: '“黑袍遮面，斗气敛息。大街东侧便是加玛帝国赫赫有名的米特尔拍卖场，先进去与雅妃做笔交易！”'
    }
  ]
};
