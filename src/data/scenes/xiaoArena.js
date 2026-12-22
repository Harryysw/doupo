import { StoryPhase } from '../../core/StoryManager.js';

export function getXiaoArenaScene(storyManager) {
  const isDefeated = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_6_ARENA_VICTORY) : false;
  const isVerified = storyManager ? storyManager.hasFlag('arena_verified') : false;

  const arenaBattleSpawns = [
    { type: 'student', x: -170, y: -30 },
    { type: 'student', x: 170, y: -30 },
    { type: 'xiaoning', x: 0, y: -150 }
  ];

  return {
    id: 'xiao_arena',
    name: '萧家演武场 · 成人礼大比',
    sceneTheme: 'arena',
    defaultSpawn: { x: 0, y: 240 },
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
        x: 0,
        y: -250,
        promptText: isVerified ? '查看璀璨金光' : '手抚魔石考核',
        isQuestTarget: !isVerified && !isDefeated,
        dialogues: isVerified ? [
          {
            speaker: '测验魔石碑',
            avatar: '碑',
            avatarBg: '#f39c12',
            text: '石碑上“斗之气：七段！高级！”的耀眼金光尚未散去。'
          }
        ] : [
          {
            speaker: '中年测验员',
            avatar: '考',
            avatarBg: '#57606f',
            focusPos: { x: 0, y: -250 },
            text: '【手掌剧颤，失声惊叫】“金光……璀璨夺目！【斗之气：七段！】级别：高级！！”',
            shake: 10
          },
          {
            speaker: '全场萧家族人',
            avatar: '众',
            avatarBg: '#353b48',
            text: '“轰——！短短一年连跳四段？！这根本不是天才，这是妖孽啊！大长老的脸色都绿了！”'
          },
          {
            speaker: '萧宁',
            avatar: '宁',
            avatarBg: '#8854d0',
            focusPos: { x: 0, y: -150 },
            text: '【气急败坏吞下一枚增气丹，周身青光暴涨】“我不信！魔石碑坏了不成？擂台拳脚见真章，萧炎，尝尝我的【木石拳】！”',
            shake: 8
          },
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: '“炎儿，注意地上红色预警线，闪避开他的木石拳冲锋后，趁他收招破绽贴脸甩出【[E] 八极崩】！”'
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
        name: '暗夜潜行 · 突袭加列别院 ▶',
        x: 0,
        y: 350,
        radius: 32,
        targetScene: 'jialie_dungeon',
        targetSpawn: { x: 0, y: -340 },
        isExitToWorldMap: false,
        requirePhase: StoryPhase.PHASE_6_ARENA_VICTORY,
        lockedReason: '请先在魔石碑验明境界，并在演武台上正面击垮萧宁！'
      }
    ],
    spawns: !isDefeated && isVerified ? arenaBattleSpawns : [],
    arenaBattleSpawns,
    onEnterCutscene: !isDefeated && !isVerified ? {
      dialogues: [
        {
          speaker: '大长老',
          avatar: '老',
          avatarBg: '#57606f',
          focusPos: { x: 0, y: -250 },
          text: '“族规严明！成人礼考核，先至正北【测验魔石碑】前亮明境界(按 [F] 交互)，再登擂台比武决胜！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '萧宁',
        avatar: '宁',
        avatarBg: '#8854d0',
        text: '【狂吐鲜血倒飞出擂台】“噗……八极崩……八重寸劲暗劲！你怎么可能掌握玄阶高级斗技……！”',
        shake: 10
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【一战扬名】晋升【斗之气：九段】！气血上限提升至 190、攻击再度增强！解锁群攻轰飞斗技：[R] 吹火掌！',
        shake: 8
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: 350 },
        text: '“炎儿，萧家成人礼一战已震动全族。加列家族请来一品炼药师柳席打压萧家坊市、更敢妄议薰儿，趁今夜夜色掩护，速从南门潜入加列别院斩草除根！”'
      }
    ],
    unlockSkills: ['r'],
    upgradeRealmId: 'qi_9'
  };
}
