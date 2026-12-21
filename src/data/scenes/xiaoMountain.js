/**
 * 场景 2：萧家后山幽谷 (原著第四/五章·采药、林间野狼与瀑布石洞)
 */
export const SceneXiaoMountain = {
  id: 'xiao_mountain',
  name: '萧家后山 · 幽谷松林',
  sceneTheme: 'mountain',
  bounds: { minX: -650, maxX: 650, minY: -480, maxY: 480 },
  obstacles: [
    { x: -300, y: -180, width: 90, height: 60, color: '#3d4b3e' },
    { x: 320, y: -160, width: 80, height: 70, color: '#3d4b3e' },
    { x: -200, y: 220, width: 150, height: 28, color: '#2f3b30' },
    { x: 220, y: 220, width: 150, height: 28, color: '#2f3b30' }
  ],
  npcs: [
    {
      id: 'xuner_mountain',
      name: '萧薰儿',
      avatar: '薰',
      avatarBg: '#2ed573',
      color: '#2ed573',
      x: 280,
      y: -260,
      promptText: '温情倾诉',
      dialogues: [
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '“大厅里退婚的血书，薰儿都听说了。萧炎哥哥一身傲骨，那纳兰嫣然日后定会悔断肝肠！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“薰儿，无论世人如何嗤笑，只要你还信我，我萧炎就绝不倒下！”'
        },
        {
          speaker: '萧薰儿',
          avatar: '薰',
          avatarBg: '#2ed573',
          text: '“薰儿永远信你。这后山瀑布后有一座极其隐蔽的溶洞，幽深清净，极适宜静修突破，哥哥快去看看吧。”'
        }
      ]
    }
  ],
  props: [
    { propType: 'herb', itemId: 'herb_ziye', name: '紫叶兰草', x: -440, y: -100 },
    { propType: 'herb', itemId: 'herb_ziye', name: '紫叶兰草', x: -360, y: 160 },
    { propType: 'herb', itemId: 'herb_xisui', name: '洗髓花', x: 440, y: 60 },
    { propType: 'crate', dropItem: 'coin', x: -180, y: -300 },
    { propType: 'crate', dropItem: 'potion_hp', x: 160, y: -320 }
  ],
  doors: [
    {
      id: 'door_back_plaza',
      name: '返回 · 萧家府邸广场 ◀',
      x: 0,
      y: -440,
      radius: 30,
      targetScene: 'xiao_plaza',
      targetSpawn: { x: 0, y: 280 }
    },
    {
      id: 'door_to_cave',
      name: '踏入 · 瀑布后隐秘溶洞 ▶',
      x: 0,
      y: 420,
      radius: 32,
      targetScene: 'xiao_cave',
      targetSpawn: { x: 0, y: -240 },
      requireFlag: 'cleared_mountain',
      lockedReason: '后山潜伏着狂暴赤尾狼，请先肃清林间猛兽并采摘齐草药！'
    }
  ],
  spawns: [
    { type: 'wolf', x: -260, y: -30 },
    { type: 'wolf', x: 260, y: 30 },
    { type: 'dummy', x: -60, y: -160 }
  ],
  setFlagOnClear: 'cleared_mountain',
  initialDialogues: [
    {
      speaker: '萧炎',
      avatar: '炎',
      avatarBg: '#ff4757',
      text: '“后山青松翠柏，灵气氤氲。先在此采集些紫叶兰草与洗髓花，提防林间出没的初阶魔兽赤尾狼！”'
    }
  ]
};
