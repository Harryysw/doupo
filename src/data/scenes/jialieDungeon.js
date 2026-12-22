import { StoryPhase } from '../../core/StoryManager.js';

export function getJialieDungeonScene(storyManager) {
  const isDungeonCleared = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_7_DUNGEON_CLEARED) : false;

  return {
    id: 'jialie_dungeon',
    name: '加列暗牢仓库 · 决杀斗师',
    sceneTheme: 'dungeon',
    bounds: { minX: -650, maxX: 650, minY: -500, maxY: 500 },
    obstacles: [
      { x: -220, y: -160, width: 40, height: 160, color: '#2c3e50' },
      { x: 220, y: -160, width: 40, height: 160, color: '#2c3e50' },
      { x: 0, y: 80, width: 220, height: 40, color: '#2c3e50' }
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
    spawns: isDungeonCleared ? [] : [
      { type: 'guard', x: -200, y: -180 },
      { type: 'guard', x: 200, y: -180 },
      { type: 'archer', x: -320, y: -340 },
      { type: 'archer', x: 320, y: -340 },
      { type: 'jialienu', x: 0, y: -260 }
    ],
    isFinalBossZone: true,
    initialDialogues: !isDungeonCleared ? [
      {
        speaker: '加列怒',
        avatar: '怒',
        avatarBg: '#fc5c65',
        text: '“萧家小杂种，坏我加列家族大事！老夫今日便用一星斗师的真正斗气，送你归西！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“炎儿，小心他的裂地震击红圈！优先利用吸掌拔掉暗处放箭的弩手，再用八极崩碎他的斗气硬气功！”'
      }
    ] : null,
    onCompleteDialogues: [
      {
        speaker: '加列怒',
        avatar: '怒',
        avatarBg: '#fc5c65',
        text: '“噗——！霸体被破……暗劲入髓！加列家族……绝不会罢休……”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“痛快！越阶手刃强敌！取走他的聚气散，盘膝入定，为师助你今夜凝聚气旋，晋升【一星斗者】！”'
      }
    ]
  };
}
