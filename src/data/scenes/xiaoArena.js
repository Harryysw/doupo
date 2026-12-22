import { StoryPhase } from '../../core/StoryManager.js';

export function getXiaoArenaScene(storyManager) {
  const isDefeated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;

  return {
    id: 'xiao_arena',
    name: '萧家演武场 · 成人礼大比',
    sceneTheme: 'arena',
    bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
    obstacles: [
      { x: -380, y: 0, width: 20, height: 380, color: '#c0392b' },
      { x: 380, y: 0, width: 20, height: 380, color: '#c0392b' }
    ],
    npcs: [
      {
        id: 'test_stone_arena',
        name: '测验魔石碑 (大比验真)',
        avatar: '碑',
        avatarBg: '#f39c12',
        color: '#f1c40f',
        x: -200,
        y: -220,
        promptText: '手抚魔石考核',
        dialogues: [
          {
            speaker: '中年测验员',
            avatar: '考',
            avatarBg: '#57606f',
            text: '【手掌剧颤，失声惊叫】“金光……璀璨夺目！【斗之气：七段！】级别：高级！！”'
          },
          {
            speaker: '全场萧家族人',
            avatar: '众',
            avatarBg: '#353b48',
            text: '“轰——！一年连跳四段？！这根本不是天才，这是妖孽啊！大长老的脸色都绿了！”'
          },
          {
            speaker: '萧宁',
            avatar: '宁',
            avatarBg: '#8854d0',
            text: '“我不信！擂台拳脚见真章，萧炎，给我滚上来受死！”'
          }
        ]
      }
    ],
    doors: [
      {
        id: 'door_to_map',
        name: '走出演武场 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: -360,
        radius: 36,
        isExitToWorldMap: true
      },
      {
        id: 'door_to_dungeon',
        name: '追查恶徒 · 潜入加列暗牢仓库 ▶',
        x: 0,
        y: 350,
        radius: 32,
        targetScene: 'jialie_dungeon',
        targetSpawn: { x: 0, y: -340 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_6_ARENA_VICTORY,
        lockedReason: '萧宁正带人封锁擂台挑衅，请先在演武台上正面击垮萧宁！'
      }
    ],
    spawns: isDefeated ? [] : [
      { type: 'student', x: -160, y: -40 },
      { type: 'student', x: 160, y: -40 },
      { type: 'xiaoning', x: 0, y: -140 }
    ],
    initialDialogues: !isDefeated ? [
      {
        speaker: '大长老',
        avatar: '老',
        avatarBg: '#57606f',
        text: '“族规严明！成人礼考核，先至魔石碑前亮明境界，再登擂台比武决胜！”'
      }
    ] : null,
    onCompleteDialogues: [
      {
        speaker: '萧宁',
        avatar: '宁',
        avatarBg: '#8854d0',
        text: '【狂吐鲜血倒飞出擂台】“噗……八极崩……八重寸劲暗劲！你怎么可能掌握玄阶高级斗技……！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【一战扬名】击垮萧宁！斗之气彻底稳固在【九段】！学会玄阶中级群攻斗技：[R] 吹火掌！'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        text: '“炎儿，加列家族正在秘密洗劫萧家坊市地牢！此战关乎家族存亡，速去斩除加列怒！”'
      }
    ],
    unlockSkills: ['r'],
    updateDouqiText: '斗之气：九段'
  };
}
