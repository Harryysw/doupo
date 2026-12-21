/**
 * 场景 3：幽静溶洞 · 药鼎初鸣 (原著第六/七/八章·药老现身与神妙控火)
 */
export const SceneXiaoCave = {
  id: 'xiao_cave',
  name: '幽静溶洞 · 药鼎初鸣',
  sceneTheme: 'cave',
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
      y: -120,
      promptText: '请教控火',
      dialogues: [
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“哈哈！小娃娃，吃你三年斗气，老夫这具残魂方能重现人间。你那一身筋骨韧性，可是老夫平生仅见！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          text: '“吸了我三年的斗气……你这老头，真该挨一顿揍！不过，你真能帮我三年内踏平云岚宗？”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“放肆！云岚宗算个什么东西，哪怕宗主云山出面，当年在老夫眼里也不过蝼蚁一般！为师传你第一卷药方——【筑基灵液】！”'
        },
        {
          speaker: '药老',
          avatar: '药',
          avatarBg: '#3742fa',
          text: '“凝神！以灵魂感知力控火，把方才采摘的紫叶兰草与洗髓花投入药鼎，稳在绿色最佳温区！”'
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
      targetSpawn: { x: 0, y: 350 }
    },
    {
      id: 'door_to_wutan',
      name: '穿过密道 · 出城前往乌坦城街市 ▶',
      x: 0,
      y: 270,
      radius: 32,
      targetScene: 'wutan_street',
      targetSpawn: { x: 0, y: -340 },
      requireFlag: 'brewed_potion',
      lockedReason: '尚未完成【筑基灵液】的炼化，经脉尚未重铸，不可离开！'
    }
  ],
  props: [],
  spawns: [],
  triggerAlchemy: true,
  setFlagOnClear: 'brewed_potion',
  initialDialogues: [
    {
      speaker: '神秘白光',
      avatar: '戒',
      avatarBg: '#3742fa',
      text: '【嗡——！指间的黑色骨戒骤然绽放森白冷火，一位虚幻飘渺的老者缓缓浮现于溶洞半空……】'
    }
  ],
  onCompleteDialogues: [
    {
      speaker: '药老',
      avatar: '药',
      avatarBg: '#3742fa',
      text: '“妙绝！头一遭炼药便能将灵液纯度萃取至九成九！将灵液抹入木桶沐浴，洗经伐髓吧！”'
    },
    {
      speaker: '系统提示',
      avatar: '★',
      avatarBg: '#2ed573',
      text: '【灵液淬体】经脉彻底贯通！斗之气暴涨至【七段】！习得核心斗技：[Q] 吸掌、[E] 八极崩！'
    },
    {
      speaker: '药老',
      avatar: '药',
      avatarBg: '#3742fa',
      text: '“多余的一瓶极品灵液，披上黑袍，去乌坦城的米特尔拍卖场卖个好价钱，置办实战丹药吧！”'
    }
  ],
  unlockSkills: ['q', 'e'],
  updateDouqiText: '斗之气：七段'
};
