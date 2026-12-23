/**
 * 人物档案与立绘配置表 (同时服务于过场动画人物立绘占位 & 人物图鉴)
 * 后续美术阶段只需将对应 PNG 放入 public/assets/portraits/<id>.png 并填写 portraitSrc 即可无缝替换占位立绘
 */
export const CharactersConfig = {
  xiaoyan: {
    id: 'xiaoyan',
    name: '萧炎',
    aliases: ['萧炎', '萧炎(压低嗓音)', '萧炎(黑袍压低嗓音)'],
    title: '萧家三少爷 · 药老传人',
    faction: '乌坦城 · 萧家',
    realm: '斗之气三段 ➔ 一星斗者',
    side: 'left',
    color: '#ff4757',
    accent: '#ffa502',
    avatar: '炎',
    portraitSrc: '/assets/portraits/xiaoyan.jpg', // 预留立绘路径: '/assets/portraits/xiaoyan.png'
    unlockPhase: 0,
    bio: '昔日震动乌坦城的修炼天才，却因古戒暗中吸收斗气沦为三年废柴。纳兰退婚之日写下血书“莫欺少年穷”，得药老传道后开启逆天崛起之路。'
  },
  xuner: {
    id: 'xuner',
    name: '萧薰儿',
    aliases: ['萧薰儿'],
    title: '古族千金 · 紫裙佳人',
    faction: '萧家寄居 · 神秘古族',
    realm: '斗之气九段（深不可测）',
    side: 'right',
    color: '#2ed573',
    accent: '#7bed9f',
    avatar: '薰',
    portraitSrc: '/assets/portraits/xuner.jpg',
    unlockPhase: 0,
    bio: '一袭紫裙清雅脱俗，自幼寄居萧家。在萧炎跌入谷底受尽白眼之时，始终不离不弃，坚信萧炎哥哥终有一日会重回巅峰。'
  },
  yaolao: {
    id: 'yaolao',
    name: '药老（药尘）',
    aliases: ['药老', '神秘白光'],
    title: '昔日大陆第一炼药尊者',
    faction: '星陨阁 · 灵魂体',
    realm: '灵魂残态（生前斗尊巅峰）',
    side: 'right',
    color: '#3742fa',
    accent: '#70a1ff',
    avatar: '药',
    portraitSrc: '/assets/portraits/yaolao.jpg',
    unlockPhase: 3,
    bio: '栖身于萧炎黑色骨戒中的灵魂体，曾吸收萧炎三年斗气得以苏醒。收萧炎为徒，传授炼药术、八极崩与焚诀，亦师亦父。'
  },
  nalan: {
    id: 'nalan',
    name: '纳兰嫣然',
    aliases: ['纳兰嫣然'],
    title: '云岚宗少宗主 · 云韵亲传',
    faction: '加玛帝国 · 云岚宗',
    realm: '三星斗者',
    side: 'right',
    color: '#3867d6',
    accent: '#74b9ff',
    avatar: '嫣',
    portraitSrc: '/assets/portraits/nalan.jpg',
    unlockPhase: 1,
    bio: '纳兰家族大小姐，天资卓绝且心高气傲。不愿嫁给沦为废柴的萧炎，携云岚宗威势登门强行退婚，最终与萧炎立下三年之约。'
  },
  geye: {
    id: 'geye',
    name: '葛叶',
    aliases: ['葛叶', '葛叶执事'],
    title: '云岚宗外门执事',
    faction: '加玛帝国 · 云岚宗',
    realm: '七星大斗师',
    side: 'right',
    color: '#57606f',
    accent: '#a4b0be',
    avatar: '葛',
    portraitSrc: '/assets/portraits/geye.jpg',
    unlockPhase: 1,
    bio: '随行护送纳兰嫣然前往萧家退婚的云岚宗执事，胸佩云剑三叶徽章，以古河所炼聚气散作为退婚筹码施压萧家。'
  },
  xiaozhan: {
    id: 'xiaozhan',
    name: '萧战',
    aliases: ['萧战', '族长·萧战'],
    title: '萧家现任族长',
    faction: '乌坦城 · 萧家',
    realm: '五星大斗师',
    side: 'right',
    color: '#eb4d4b',
    accent: '#ff7979',
    avatar: '战',
    portraitSrc: '/assets/portraits/xiaozhan.jpg',
    unlockPhase: 1,
    bio: '萧炎之父，性格刚烈护短。面对云岚宗以聚气散逼迫退婚，宁折不弯，力排众长老议论，全力维护儿子的尊严。'
  },
  xiaomei: {
    id: 'xiaomei',
    name: '萧媚',
    aliases: ['萧媚'],
    title: '萧家年轻一辈佼佼者',
    faction: '乌坦城 · 萧家',
    realm: '斗之气七段',
    side: 'right',
    color: '#e84393',
    accent: '#fd79a8',
    avatar: '媚',
    portraitSrc: '/assets/portraits/xiaomei.jpg',
    unlockPhase: 0,
    bio: '萧炎表妹，曾崇拜天才时期的萧炎；在萧炎斗气倒退后态度骤冷，后见萧炎在正堂血书休婚又心生复杂波澜。'
  },
  yafei: {
    id: 'yafei',
    name: '雅妃',
    aliases: ['雅妃'],
    title: '米特尔拍卖场首席拍卖师',
    faction: '乌坦城 · 米特尔家族',
    realm: '商道奇才',
    side: 'right',
    color: '#e84118',
    accent: '#ff6b81',
    avatar: '雅',
    portraitSrc: '/assets/portraits/yafei.jpg',
    unlockPhase: 4,
    bio: '一袭红裙风姿绰约，八面玲珑、眼光毒辣。一眼识破黑袍萧炎背后蕴含的炼药大师价值，果断高价收购筑基灵液结下善缘。'
  },
  guni: {
    id: 'guni',
    name: '谷尼大师',
    aliases: ['谷尼大师'],
    title: '米特尔拍卖场首席鉴宝师',
    faction: '乌坦城 · 米特尔家族',
    realm: '二品炼药师',
    side: 'right',
    color: '#27ae60',
    accent: '#55efc4',
    avatar: '尼',
    portraitSrc: '/assets/portraits/guni.jpg',
    unlockPhase: 4,
    bio: '乌坦城屈指可数的二品炼药师，持银针鉴定出萧炎所炼筑基灵液纯度高达九成五以上，惊为天人。'
  },
  xiaoning: {
    id: 'xiaoning',
    name: '萧宁',
    aliases: ['萧宁'],
    title: '大长老之孙 · 萧家年轻天骄',
    faction: '乌坦城 · 萧家',
    realm: '斗之气八段（增气散强升）',
    side: 'right',
    color: '#8854d0',
    accent: '#a29bfe',
    avatar: '宁',
    portraitSrc: '/assets/portraits/xiaoning.jpg',
    unlockPhase: 5,
    bio: '嫉妒萧炎受薰儿青睐，在成人礼大比上暗服增气散强行冲击境界，施展木石拳挑衅，却被萧炎一记八极崩暗劲重创。'
  },
  jialiebi: {
    id: 'jialiebi',
    name: '加列毕',
    aliases: ['加列毕', '加列族长'],
    title: '加列家族族长',
    faction: '乌坦城 · 加列家族',
    realm: '五星大斗师',
    side: 'right',
    color: '#c0392b',
    accent: '#e74c3c',
    avatar: '毕',
    portraitSrc: '/assets/portraits/jialiebi.jpg',
    unlockPhase: 4,
    bio: '乌坦城三大家族之一加列家族的掌权者，老谋深算、心狠手辣。重金礼聘一品炼药师柳席量产回春散打压萧家坊市，企图独霸乌坦城。'
  },
  jialieao: {
    id: 'jialieao',
    name: '加列奥',
    aliases: ['加列奥'],
    title: '加列家族少爷',
    faction: '乌坦城 · 加列家族',
    realm: '斗之气八段',
    side: 'right',
    color: '#d35400',
    accent: '#f39c12',
    avatar: '奥',
    portraitSrc: '/assets/portraits/jialieao.jpg',
    unlockPhase: 4,
    bio: '加列毕之子，生性纨绔跋扈。仗着柳席撑腰在乌坦坊市横行霸道，屡次挑衅萧家子弟并觊觎萧薰儿。'
  },
  liuxi: {
    id: 'liuxi',
    name: '柳席',
    aliases: ['柳席', '一品炼药师·柳席'],
    title: '加列家族客卿 · 一品炼药师',
    faction: '乌坦城 · 加列家族客卿',
    realm: '一品炼药师',
    side: 'right',
    color: '#8e44ad',
    accent: '#c56cf0',
    avatar: '柳',
    portraitSrc: '/assets/portraits/liuxi.jpg',
    unlockPhase: 4,
    bio: '贪婪好色的一品炼药师，受加列毕重金招揽炼制回春散围剿萧家坊市，甚至对萧薰儿起了歹念，最终在加列别院被黑袍萧炎暗夜斩杀。'
  },
  lingying: {
    id: 'lingying',
    name: '凌影',
    aliases: ['凌影', '神秘黑影', '斗皇·凌影'],
    title: '古族暗影护卫 · 斗皇强者',
    faction: '神秘古族（贴身护卫萧薰儿）',
    realm: '斗皇巅峰',
    side: 'right',
    color: '#1e272e',
    accent: '#00d2d3',
    avatar: '影',
    portraitSrc: '/assets/portraits/lingying.jpg',
    unlockPhase: 6,
    bio: '萧薰儿身旁深藏不露的古族贴身护卫，实力高达斗皇！常年隐匿于暗影之中，在加列别院之夜现身以斗皇威压震慑加列毕，暗中认可萧炎的胆识。'
  },
  ruolin: {
    id: 'ruolin',
    name: '若琳导师',
    aliases: ['若琳导师', '若琳'],
    title: '迦南学院黄阶二班导师',
    faction: '迦南学院',
    realm: '五星大斗师',
    side: 'right',
    color: '#0984e3',
    accent: '#74b9ff',
    avatar: '琳',
    portraitSrc: '/assets/portraits/ruolin.jpg',
    unlockPhase: 7,
    bio: '负责乌坦城招生的迦南学院温柔导师，外柔内刚、爱才如命。亲眼见证萧炎以一星斗者之姿展现出惊人实战天赋后，破例特批一年假期准其外出历练。'
  },
  xiaoyu: {
    id: 'xiaoyu',
    name: '萧玉',
    aliases: ['萧玉'],
    title: '迦南学院学员 · 萧炎表姐',
    faction: '乌坦城 · 萧家 / 迦南学院',
    realm: '五星斗者',
    side: 'right',
    color: '#e17055',
    accent: '#fab1a0',
    avatar: '玉',
    portraitSrc: '/assets/portraits/xiaoyu.jpg',
    unlockPhase: 7,
    bio: '性格火辣直爽的萧家表姐，早年进入迦南学院修行。起初对昔日废柴表弟颇多成见，却在招生校场上被萧炎的惊人蜕变震撼得哑口无言。'
  },
  jialienu: {
    id: 'jialienu',
    name: '加列怒',
    aliases: ['加列怒'],
    title: '加列家族悍将（第一关关底Boss）',
    faction: '乌坦城 · 加列家族',
    realm: '一星斗师',
    side: 'right',
    color: '#fc5c65',
    accent: '#ff4757',
    avatar: '怒',
    portraitSrc: '/assets/portraits/jialienu.jpg',
    unlockPhase: 6,
    bio: '加列家族核心斗师，受命暗中洗劫萧家坊市仓库。身披斗气霸体护甲，擅长裂地震击，最终被萧炎越阶破韧斩杀。'
  }
};

/**
 * 根据对话说话人名称匹配角色档案（用于过场动画自动展示对应人物立绘占位）
 */
export function resolveCharacterBySpeaker(speakerName) {
  if (!speakerName) return null;
  for (const ch of Object.values(CharactersConfig)) {
    if (ch.name === speakerName || (ch.aliases && ch.aliases.includes(speakerName))) {
      return ch;
    }
  }
  // 模糊前缀匹配
  for (const ch of Object.values(CharactersConfig)) {
    if (speakerName.includes(ch.name)) {
      return ch;
    }
  }
  return null;
}
