/**
 * 场景 6：成人礼大比演武台 (原著第十一/十二/十三章·石碑打脸与八极崩震退萧宁)
 */
export const SceneXiaoArena = {
  id: 'xiao_arena',
  name: '萧家演武场 · 成人礼大比',
  sceneTheme: 'arena',
  bounds: { minX: -550, maxX: 550, minY: -400, maxY: 400 },
  obstacles: [
    { x: -380, y: 0, width: 20, height: 380, color: '#c0392b' }, // 擂台红绳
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
          text: '【手掌颤抖，揉了揉眼珠，失声尖叫】“金光……璀璨夺目！【斗之气：七段！】级别：高级！！”'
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
          text: '“我不信！你定是用作弊手段迷惑了魔石碑！擂台拳脚见真章，萧炎，给我滚上来受死！”'
        }
      ],
      setFlagOnFinish: 'tested_arena_stone'
    }
  ],
  doors: [
    {
      id: 'door_back_street',
      name: '返回 · 乌坦城街市 ◀',
      x: 0,
      y: -360,
      radius: 30,
      targetScene: 'wutan_street',
      targetSpawn: { x: 0, y: 320 }
    },
    {
      id: 'door_to_dungeon',
      name: '追查恶徒 · 潜入加列暗牢仓库 ▶',
      x: 0,
      y: 350,
      radius: 32,
      targetScene: 'jialie_dungeon',
      targetSpawn: { x: 0, y: -340 },
      requireFlag: 'defeated_xiaoning',
      lockedReason: '萧宁正带人封锁擂台挑衅，请先在演武台上正面击垮萧宁！'
    }
  ],
  spawns: [
    { type: 'student', x: -160, y: -40 },
    { type: 'student', x: 160, y: -40 },
    { type: 'xiaoning', x: 0, y: -140 }
  ],
  setFlagOnClear: 'defeated_xiaoning',
  initialDialogues: [
    {
      speaker: '大长老',
      avatar: '老',
      avatarBg: '#57606f',
      text: '“族规严明！成人礼考核，先至魔石碑前亮明境界，再登擂台比武决胜！”'
    }
  ],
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
