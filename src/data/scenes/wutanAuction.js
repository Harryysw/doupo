import { StoryPhase } from '../../core/StoryManager.js';

export function getWutanAuctionScene(storyManager) {
  const isTraded = storyManager ? storyManager.isPhaseAtLeast(StoryPhase.PHASE_5_MARKET_TRADED) : false;

  return {
    id: 'wutan_auction',
    name: '米特尔拍卖场 · 鉴宝内厅',
    sceneTheme: 'hall',
    bounds: { minX: -450, maxX: 450, minY: -320, maxY: 320 },
    obstacles: [
      { x: -180, y: -100, width: 40, height: 40, color: '#c0392b' },
      { x: 180, y: -100, width: 40, height: 40, color: '#c0392b' },
      { x: 0, y: -140, width: 160, height: 40, color: '#d35400' }
    ],
    npcs: [
      {
        id: 'yafei_auction',
        name: '雅妃 (首席拍卖师)',
        avatar: '雅',
        avatarBg: '#e84118',
        color: '#e84118',
        x: -60,
        y: -200,
        promptText: isTraded ? '闲聊叙旧' : '出售筑基灵液',
        dialogues: isTraded ? [
          {
            speaker: '雅妃',
            avatar: '雅',
            avatarBg: '#e84118',
            text: '【红唇微勾，美眸顾盼生辉】“黑袍弟弟，日后若还有这等极品灵液，可一定要优先来照顾姐姐的生意呀～”'
          }
        ] : [
          {
            speaker: '雅妃',
            avatar: '雅',
            avatarBg: '#e84118',
            text: '【旗袍紧裹，身姿曼妙】“这位黑袍先生，您拿出的这瓶绿色药液，真有加速斗之气凝聚的神效？”'
          },
          {
            speaker: '谷尼大师',
            avatar: '尼',
            avatarBg: '#27ae60',
            text: '【手持银针，满面骇然】“天……药气凝而不散，纯度至少在九成五！能让斗之气加速凝聚……这绝对是至少三品以上炼药大师的手笔！”'
          },
          {
            speaker: '萧炎(压低嗓音)',
            avatar: '炎',
            avatarBg: '#2f3542',
            text: '“小丫头，老夫初来乌坦城，换些金币与基础丹药花花，开个价吧。”'
          },
          {
            speaker: '雅妃',
            avatar: '雅',
            avatarBg: '#e84118',
            text: '“先生说笑了！米特尔拍卖行当场以 300 金币高价收购，并奉上两枚特制【回春散】结个善缘，日后还望老先生常来光顾！”'
          },
          {
            speaker: '系统提示',
            avatar: '★',
            avatarBg: '#ffa502',
            text: '【交易达成】获得【300金币】与【2瓶回春散】！按 [1] 键可在激战时快捷饮用回血！'
          }
        ]
      }
    ],
    doors: [
      {
        id: 'door_back_street',
        name: '离开 · 返回乌坦城街道 ◀',
        x: -380,
        y: 0,
        radius: 30,
        targetScene: 'wutan_street',
        targetSpawn: { x: 380, y: 0 },
        isExitToWorldMap: false
      }
    ],
    props: [],
    spawns: [],
    initialDialogues: null
  };
}
