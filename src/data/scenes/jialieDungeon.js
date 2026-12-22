import { StoryPhase } from '../../core/StoryManager.js';

export function getJialieDungeonScene(storyManager) {
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;

  return {
    id: 'jialie_dungeon',
    name: '加列暗牢仓库 · 决杀斗师',
    sceneTheme: 'dungeon',
    defaultSpawn: { x: 0, y: -340 },
    bounds: { minX: -650, maxX: 650, minY: -500, maxY: 500 },
    obstacles: [
      { x: -220, y: -120, width: 40, height: 150, color: '#2c3e50' },
      { x: 220, y: -120, width: 40, height: 150, color: '#2c3e50' },
      { x: 0, y: 120, width: 220, height: 40, color: '#2c3e50' }
    ],
    npcs: [],
    props: [
      { propType: 'crate', dropItem: 'potion_hp', x: -420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: 420, y: -300 },
      { propType: 'crate', dropItem: 'coin', x: -420, y: 300 },
      { propType: 'crate', dropItem: 'potion_hp', x: 420, y: 300 }
    ],
    doors: [
      {
        id: 'door_back_to_map',
        name: '走出暗牢 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -440,
        radius: 36,
        isExitToWorldMap: true
      }
    ],
    // 第一波：前排刀手 + 后排暗处弩手，先热身破阵
    spawns: isDungeonCleared ? [] : [
      { type: 'guard', x: -180, y: -40 },
      { type: 'guard', x: 180, y: -40 },
      { type: 'archer', x: -340, y: 210 },
      { type: 'archer', x: 340, y: 210 }
    ],
    // 第二波：第一波肃清后触发加列怒一星斗师 Boss 战
    bossIntroDialogues: [
      {
        speaker: '加列怒',
        avatar: '怒',
        avatarBg: '#fc5c65',
        text: '【轰！暗牢铁门震碎，狂暴斗师威压倾泻而出】“废物！连个九段小鬼都拦不住！萧家小杂种，老夫今日便让你见识真正的一星斗师！”',
        shake: 14
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“炎儿小心！他周身有蓝色斗气霸体护甲，常规攻击无法击退！躲开他的裂地红圈，用普攻攒气接【[E] 八极崩】击碎霸体，趁 3 秒瘫痪易伤一举重创！”'
      }
    ],
    bossSpawns: [
      { type: 'jialienu', x: 0, y: 250 }
    ],
    isFinalBossZone: true,
    upgradeRealmId: 'douzhe_1',
    initialDialogues: !isDungeonCleared ? [
      {
        speaker: '加列家护卫长',
        avatar: '刀',
        avatarBg: '#eb3b5a',
        text: '“不好，萧家的人杀进来了！刀手上前顶住，弩手在柱后放冷箭！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“先用【[Q] 吸掌】把柱子后的弩手拉出来解决，再用【[R] 吹火掌】灼烧控场！箱子里还有补给回春散！”'
      }
    ] : null,
    onCompleteDialogues: [
      {
        speaker: '加列怒',
        avatar: '怒',
        avatarBg: '#fc5c65',
        text: '“噗——！斗师霸体竟被生生崩碎……暗劲入髓……你到底是谁的弟子……”',
        shake: 12
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“痛快！越阶手刃一星斗师！取走他怀中的聚气散，盘膝入定，为师助你今夜凝聚晶体气旋，正式晋升【一星斗者】！”'
      }
    ]
  };
}
