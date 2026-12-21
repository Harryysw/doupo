/**
 * 斗技数值与机制配置表 (策划专区)
 */
export const SkillsConfig = {
  // 基础轻击 3 连招
  attack: {
    id: 'attack',
    name: '基础连击',
    key: 'leftClick',
    cooldown: 0.28,
    comboCount: 3,
    steps: [
      { damage: 18, range: 65, angleArc: Math.PI / 2.5, knockback: 250, hitstop: 3, screenShake: 2 },
      { damage: 22, range: 70, angleArc: Math.PI / 2.5, knockback: 300, hitstop: 3, screenShake: 3 },
      { damage: 38, range: 85, angleArc: Math.PI / 2, knockback: 650, hitstop: 5, screenShake: 6 } // 第三段重击轰飞
    ]
  },

  // 身法闪避
  space: {
    id: 'space',
    name: '身法闪避',
    key: 'Space',
    cooldown: 1.4,
    dashDistance: 680,
    iFrameDuration: 0.25 // 无敌帧时间
  },

  // 黄阶高级斗技：吸掌
  q: {
    id: 'q',
    name: '吸掌',
    key: 'KeyQ',
    cooldown: 3.2,
    range: 280,
    angleArc: Math.PI / 3, // 60度扇形
    pullForce: 1200,
    stunDuration: 0.65,
    damage: 15,
    effectColor: '#00f0ff'
  },

  // 玄阶高级斗技：八极崩
  e: {
    id: 'e',
    name: '八极崩',
    key: 'KeyE',
    cooldown: 5.5,
    range: 85,
    angleArc: Math.PI / 2.2, // 贴身寸劲判定
    initialDamage: 80,
    knockback: 1400,
    hitstop: 8, // 强烈卡肉停顿 8 帧
    screenShake: 18, // 强力震屏
    darkForceTicks: 8, // 8重暗劲
    darkForceTickInterval: 0.08,
    darkForceTickDamage: 24,
    darkForceDelay: 0.9, // 命中后0.9秒开始爆发
    effectColor: '#ff3838'
  },

  // 玄阶中级斗技：吹火掌
  r: {
    id: 'r',
    name: '吹火掌',
    key: 'KeyR',
    cooldown: 4.5,
    range: 340,
    angleArc: Math.PI / 2.8,
    damage: 45,
    knockback: 1350,
    burnDuration: 3.0,
    burnTickDamage: 8,
    effectColor: '#ff9f1a'
  }
};
