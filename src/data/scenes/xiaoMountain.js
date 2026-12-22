import { StoryPhase } from '../../core/StoryManager.js';

export function getXiaoMountainScene(storyManager) {
  const isCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_3_MOUNTAIN_TRAINED) : false;
  const wolvesLeft = storyManager
    ? Math.max(0, storyManager.mountainWolvesTotal - storyManager.mountainWolvesDefeated)
    : 2;

  const spawns = [{ type: 'dummy', x: -70, y: -170 }]; // 练招木桩始终保留，不计入必须击杀
  if (!isCleared) {
    if (wolvesLeft >= 1) spawns.push({ type: 'wolf', x: -270, y: 20 });
    if (wolvesLeft >= 2) spawns.push({ type: 'wolf', x: 270, y: 60 });
  }

  return {
    id: 'xiao_mountain',
    name: '萧家后山 · 幽谷松林',
    sceneTheme: 'mountain',
    defaultSpawn: { x: 0, y: -320 },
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
            text: isCleared
              ? '“萧炎哥哥，赤尾狼已除且灵草采齐，南面瀑布后的隐蔽溶洞极适合静修，哥哥快去吧。”'
              : '“大厅里退婚的血书，薰儿都听说了。萧炎哥哥一身傲骨，那纳兰嫣然日后定会悔断肝肠！林间有赤尾狼出没，采集灵草时要小心身法闪避（空格键）哦。”'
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
        name: '走入山道 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -440,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_cave',
        name: '踏入 · 瀑布后隐秘溶洞 ▶',
        x: 0,
        y: 420,
        radius: 32,
        targetScene: 'xiao_cave',
        targetSpawn: { x: 0, y: -230 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_3_MOUNTAIN_TRAINED,
        lockedReason: '请先肃清林间全部赤尾狼，并采齐 3 株炼药灵草（紫叶兰草×2、洗髓花×1）！'
      }
    ],
    spawns,
    initialDialogues: !isCleared ? [
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        text: '“休书是写下了，可三年之约转瞬即逝……这三年无论怎么苦修，体内斗气都莫名其妙流逝殆尽，凭斗之气三段，拿什么上云岚宗？”'
      },
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        text: '“罢了，怨天尤人无用！先在后山采齐 3 株药草（紫叶兰草×2、洗髓花×1）换些药液固本，顺便拿赤尾狼与木桩磨炼拳脚！（左键三连击，空格闪避）”'
      }
    ] : null
  };
}
