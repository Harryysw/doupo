import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 3：瀑布隐秘溶洞 · 筑基灵液炼制与破境传艺
 * 在后山完成拜师后，于此静室控火炼制【筑基灵液】（紫叶兰草 + 洗髓花 + 一阶木系魔核），
 * 先沐浴突破【斗之气：七段】并习得【吸掌】【八极崩】，再携剩余灵液前往乌坦城米特尔拍卖场寄拍。
 */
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
        promptText: '请教老师',
        dialogues: [
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: isAlchemyDone
              ? '“炎儿，筑基灵液已助你突破斗之气七段，【吸掌】与【八极崩】也已传你。披上黑袍去乌坦城米特尔拍卖场寄拍剩余灵液、批量采购后续药材吧！”'
              : '“凝神御火！将备好的紫叶兰草、洗髓花与一阶木系魔核投入药鼎，把火候稳在绿色温区！”'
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
    // 进入溶洞后直接由药老指导控火炼制第一炉【筑基灵液】
    onEnterCutscene: !isAlchemyDone ? {
      onCompleteAction: 'startAlchemy',
      dialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“不错，这瀑布后的溶洞清静隐蔽，正适合炼药。紫叶兰草、洗髓花与一阶木系魔核都已备妥，今日便由为师护法，让你亲手炼出第一瓶【筑基灵液】！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '“弟子定不负老师所望！三年蛰伏，今日便借这药鼎重开经脉！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“妙绝！头一遭控火便能稳住药性将筑基灵液萃取大成！速将灵液倾入石池沐浴，趁药力未散，把这三年郁结的经脉彻底冲开！”'
      },
      {
        speaker: '萧炎',
        avatar: '炎',
        avatarBg: '#ff4757',
        focusPos: { x: 0, y: -220 },
        shake: 8,
        text: '【炽热药力顺着周身毛孔汹涌灌入，枯竭三年的经脉寸寸复苏，体内斗之气节节攀升，一举冲破瓶颈！】“这种久违的力量感……我终于回来了！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“境界回来了，手里也得有拿得出手的杀招！今日先传你黄阶高级【吸掌】与玄阶高级【八极崩】——前者远程拉扯聚敌，后者贴身暗劲叠加八重爆发，专破斗师霸体护甲！”'
      },
      {
        speaker: '药老',
        avatar: '药',
        avatarBg: '#3742fa',
        focusPos: { x: 0, y: -110 },
        text: '“剩下的筑基灵液别浪费了。披上黑袍遮住面容，去乌坦城【米特尔拍卖场】寄拍换些金币，再顺带批量采买后续修炼药材！”'
      },
      {
        speaker: '系统提示',
        avatar: '★',
        avatarBg: '#2ed573',
        text: '【境界质变】晋升【斗之气：七段】！气血上限 150、灵魂上限 70、攻击倍率 125%！解锁斗技：[Q] 吸掌、[E] 八极崩！',
        shake: 10
      }
    ],
    unlockSkills: ['q', 'e'],
    upgradeRealmId: 'qi_7'
  };
}
