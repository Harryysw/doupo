import { StoryPhase } from '../../core/StoryManager.js';

/**
 * 场景 1：萧家迎客正堂
 * 处于退婚阶段时，萧炎一踏入正堂即自动触发【纳兰退婚·血书休书】完整过场演出！
 * 过场结束后纳兰嫣然与葛叶愤然离场，留下萧战、大长老与茶桌血痕供玩家自由对话回味。
 */
export function getXiaoHallScene(storyManager) {
  const phase = storyManager ? storyManager.phase : StoryPhase.PHASE_1_DIVORCE;
  const isDivorcePending = phase <= StoryPhase.PHASE_1_DIVORCE;
  const npcs = [];

  if (isDivorcePending) {
    npcs.push({
      id: 'nalan_hall',
      name: '纳兰嫣然 (云岚宗亲传)',
      avatar: '嫣',
      avatarBg: '#3867d6',
      color: '#4b7bec',
      x: 0,
      y: -140,
      promptText: '对峙',
      dialogues: []
    });
    npcs.push({
      id: 'geye_hall',
      name: '葛叶 (云岚宗执事)',
      avatar: '葛',
      avatarBg: '#57606f',
      color: '#a4b0be',
      x: 120,
      y: -160,
      promptText: '冷眼相看',
      dialogues: []
    });
  } else {
    npcs.push({
      id: 'empty_guest_seat',
      name: '空荡贵客席 (茶桌血痕)',
      avatar: '席',
      avatarBg: '#2f3542',
      color: '#718093',
      x: 0,
      y: -140,
      promptText: '查看血书残痕',
      dialogues: [
        {
          speaker: '木桌血痕',
          avatar: '席',
          avatarBg: '#2f3542',
          text: '【纳兰嫣然已愤然离去】茶桌上仍残留着萧炎挥毫写下的血书墨迹，以及萧战捏碎的石粉。'
        }
      ]
    });
  }

  npcs.push({
    id: 'elders_hall',
    name: '萧家大长老',
    avatar: '长',
    avatarBg: '#7f8c8d',
    color: '#bdc3c7',
    x: -240,
    y: -180,
    promptText: '交谈',
    dialogues: [
      {
        speaker: '萧家大长老',
        avatar: '长',
        avatarBg: '#7f8c8d',
        text: '【脸色铁青哼了一声】“逞了一时英雄气概，把聚气散推了回去，三年后你若败了，萧家颜面何存！”'
      }
    ]
  });

  npcs.push({
    id: 'xiaozhan_hall',
    name: '族长·萧战',
    avatar: '战',
    avatarBg: '#eb4d4b',
    color: '#eb4d4b',
    x: -120,
    y: -220,
    promptText: '父子对话',
    dialogues: [
      {
        speaker: '萧战',
        avatar: '战',
        avatarBg: '#eb4d4b',
        text: '“炎儿，好！好一个三十年河东，三十年河西！这才是老夫的种！去后山透透气吧，有为父在，家族这帮老顽固翻不了天！”'
      }
    ]
  });

  return {
    id: 'xiao_hall',
    name: '萧家正堂 · 纳兰退婚',
    sceneTheme: 'hall',
    defaultSpawn: { x: 0, y: 200 },
    bounds: { minX: -500, maxX: 500, minY: -360, maxY: 360 },
    obstacles: [
      { x: -240, y: -90, width: 36, height: 36, color: '#4b382a' },
      { x: 240, y: -90, width: 36, height: 36, color: '#4b382a' },
      { x: -240, y: 130, width: 36, height: 36, color: '#4b382a' },
      { x: 240, y: 130, width: 36, height: 36, color: '#4b382a' }
    ],
    npcs,
    doors: [
      {
        id: 'door_back_plaza',
        name: '走出正堂 · 返回萧家广场 ◀',
        x: 0,
        y: 310,
        radius: 32,
        targetScene: 'xiao_plaza',
        targetSpawn: { x: 0, y: -300 },
        isExitToWorldMap: false
      }
    ],
    props: [],
    spawns: [],
    // 一踏入正堂即自动触发的退婚大戏过场动画
    onEnterCutscene: isDivorcePending ? {
      onCompleteAction: 'completeDivorce',
      dialogues: [
        {
          speaker: '旁白',
          avatar: '引',
          avatarBg: '#2c3e50',
          focusPos: { x: 0, y: -150 },
          text: '“萧炎刚踏入迎客正堂，气氛瞬间凝固。首位萧战面带寒霜，大长老垂涎盯着玉匣，云岚宗天骄纳兰嫣然端坐客席，神态居高临下。”'
        },
        {
          speaker: '纳兰嫣然',
          avatar: '嫣',
          avatarBg: '#3867d6',
          focusPos: { x: 0, y: -140 },
          text: '“萧炎，三年了，你斗气倒退止步三段，而我已被云岚宗云韵宗主收为关门弟子。强扭的瓜不甜，这份当年长辈定下的婚约，作罢吧！”'
        },
        {
          speaker: '葛叶执事',
          avatar: '葛',
          avatarBg: '#57606f',
          focusPos: { x: 120, y: -160 },
          text: '“萧族长，此乃我宗古河大师亲手炼制的四品聚气散！能保萧家再添一位斗者！请放嫣然小姐自由吧！”'
        },
        {
          speaker: '萧家大长老',
          avatar: '老',
          avatarBg: '#7f8c8d',
          focusPos: { x: -240, y: -180 },
          text: '【双眼死死盯着玉匣中的丹药，贪婪咽了口唾沫】“族长……聚气散千金难求！为了一个废柴少爷的虚名，得罪云岚宗实为不智啊！”'
        },
        {
          speaker: '萧战',
          avatar: '战',
          avatarBg: '#eb4d4b',
          focusPos: { x: -120, y: -220 },
          shake: 10,
          text: '【咔嚓！掌中茶杯生生捏为石粉，恐怖斗气席卷大堂】“好一个云岚宗！当真以为我萧家无人、任你们踩在脚底不成？！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: 120 },
          text: '“父亲，不必动怒！为了这等目光短浅之辈气坏身子，不值！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: 40 },
          shake: 12,
          text: '【大步走上前，拔出随身匕首撕下青衫衣袖，咬破食指，挥毫写就血色休书掷于桌上！】'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -40 },
          text: '“纳兰嫣然，今日并非你退我婚，而是我萧炎——休了你纳兰嫣然！”'
        },
        {
          speaker: '萧炎',
          avatar: '炎',
          avatarBg: '#ff4757',
          focusPos: { x: 0, y: -40 },
          shake: 18,
          text: '“三年之后，我萧炎必登云岚山巅！三十年河东，三十年河西，莫欺少年穷！！”'
        },
        {
          speaker: '纳兰嫣然',
          avatar: '嫣',
          avatarBg: '#3867d6',
          focusPos: { x: 0, y: -140 },
          text: '【面容苍白，咬着银牙起身拂袖】“好……很好！三年后云岚宗山门，我纳兰嫣然候你大驾！葛叶长老，我们走！”'
        }
      ]
    } : null
  };
}
