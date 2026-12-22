import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 3：瀑布隐秘溶洞 · 药老亲手炼制筑基灵液
 * 严格贴合原著：第一瓶【筑基灵液】由药老亲自祭出异火【骨灵冷火】出手炼制，
 * 萧炎旁观震撼并浸泡突破【斗之气：七段】、获传【吸掌】【八极崩】；
 * 控火炼药小游戏改为后续拜师学艺时的「控火入门练习」（随时可在炼药炉页体验）。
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
        promptText: '请教控火',
        dialogues: [
          {
            speaker: '药老',
            avatar: '药',
            avatarBg: '#3742fa',
            text: isAlchemyDone
              ? '“炎儿，筑基灵液已助你突破斗之气七段！披上黑袍去米特尔拍卖场寄拍剩余灵液、批量采购后续药材吧；若想提前演练控火手法，也可随时打开【炼药炉】页练习。”'
              : '“退后几步看仔细了，为师今日便让你见识见识何为炼药术！”'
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
    // 严格还原原著：首次炼制筑基灵液由药老亲自祭出异火【骨灵冷火】出手炼成
    onEnterCutscene: !isAlchemyDone ? {
      onCompleteAction: 'yaoLaoRefinesLiquid',
      dialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“不错，这瀑布后的溶洞清静隐蔽。紫叶兰草、洗髓花与一阶木系魔核都已备妥——你如今尚无炼药根基，第一炉便由为师亲自出手，你且瞪大眼睛看好了！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          shake: 10,
          text: '【老者袖袍一挥，森白色的【骨灵冷火】骤然席卷药鼎！紫叶兰草、洗髓花与魔核先后投入，在冰火交融的恐怖温度下瞬间化作精纯翠绿药液！】'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -220 },
          text: '【目瞪口呆地盯着药鼎中翻涌的碧绿灵液，连呼吸都忘了】“只用几息便提纯出如此浓烈的药力……这就是大陆巅峰炼药尊者的手段吗？！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          focusPos: { x: 0, y: -110 },
          text: '“嘿嘿，眼红了吧？以后等你的灵魂力量再强些，为师再手把手教你亲自控火成丹！眼下先把这瓶【筑基灵液】倾入石池沐浴，重开这三年亏空的经脉！”'
        }
      ]
    } : null,
    onCompleteDialogues: [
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
        text: '【境界质变】晋升【斗之气：七段】！气血上限 150、灵魂上限 70、攻击倍率 125%！解锁斗技：[Q] 吸掌、[E] 八极崩！（控火练习已在【炼药炉】页开放）',
        shake: 10
      }
    ],
    unlockSkills: ['q', 'e'],
    upgradeRealmId: 'qi_7'
  };
}
