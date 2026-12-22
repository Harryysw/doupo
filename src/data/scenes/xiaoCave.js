import { StoryPhase } from '../../core/StoryManager.js';

export function getXiaoCaveScene(storyManager) {
  const isAlchemyDone = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_4_ALCHEMY_SUCCESS) : false;

  return {
    id: 'xiao_cave',
    name: '幽静溶洞 · 药鼎初鸣',
    sceneTheme: 'cave',
    defaultSpawn: { x: 0, y: -220 },
    bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
    obstacles: [
      { x: -200, y: -100, width: 45, height: 45, color: '#1f2438' },
      { x: 200, y: -100, width: 45, height: 45, color: '#1f2438' }
    ],
    npcs: [
      {
        id: 'yaolao_cave',
        name: '药老 (灵魂体)',
        avatar: '药',
        avatarBg: '#3742fa',
        color: '#70a1ff',
        x: 0,
        y: -110,
        promptText: '请教控火',
        dialogues: [
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: isAlchemyDone
              ? '“炎儿，灵液已助你突破斗之气七段！披上黑袍去乌坦城米特尔拍卖场换些金币与实战丹药吧！”'
              : '“小家伙，凝神御火！将紫叶兰草与洗髓花投入药鼎，稳在绿色最佳温区！”'
          }
        ]
      }
    ],
    doors: [
      {
        id: 'door_back_mountain',
        name: '返回 · 后山幽谷 ◀',
        x: 0,
        y: -280,
        radius: 30,
        targetScene: 'xiao_mountain',
        targetSpawn: { x: 0, y: 350 },
        isExitToWorldMap: false
      },
      {
        id: 'door_to_wutan',
        name: '穿过密道 · 打开乌坦城地理全图 🗺️',
        x: 0,
        y: 270,
        radius: 36,
        isExitToWorldMap: true,
        requirePhase: StoryPhase.PHASE_4_ALCHEMY_SUCCESS,
        lockedReason: '尚未完成【筑基灵液】的炼化，经脉尚未重铸，不可离开！'
      }
    ],
    props: [],
    spawns: [],
    // 一进入溶洞自动触发药老苏醒过场 -> 无缝衔接到控火炼药
    onEnterCutscene: !isAlchemyDone ? {
      onCompleteAction: 'startAlchemy',
      dialogues: [
        {
          speaker: '神秘白光',
          avatar: '戒',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          shake: 8,
          text: '【嗡——！指间的黑色骨戒骤然绽放森白冷火，一位白袍白发、虚幻飘渺的老者缓缓浮现于溶洞半空……】'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“嘿嘿，小娃娃，三年斗气温养，老夫这具残魂方能复苏。拜我为师，今日便教你用刚采的灵草炼制【筑基灵液】！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“妙绝！头一遭炼药便将筑基灵液萃取大成！速将灵液倾入木桶沐浴，洗经伐髓，重开郁结经脉！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【境界质变】晋升【斗之气：七段】！气血上限提升至 150、攻击力大幅增强！解锁斗技：[Q] 吸掌、[E] 八极崩！',
        shake: 10
      }
    ],
    unlockSkills: ['q', 'e'],
    upgradeRealmId: 'qi_7'
  };
}
