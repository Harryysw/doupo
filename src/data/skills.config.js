/**
 * 斗技数值与机制配置表 (策划专区)
 * 包含伤害、削韧值(poiseDamage)、斗气消耗/回复(douqiCost/douqiGain)与打击感参数
 */
export const SkillsConfig = {
  // 基础轻击 3 连招（命中回复斗气，附带微前踏寸劲）
  attack: {
    id: 'attack',
    name: '基础连击',
    key: 'leftClick',
    cooldown: 0.26,
    comboCount: 3,
    steps: [
      { damage: 18, poiseDamage: 8, douqiGain: 12, lunge: 130, range: 68, angleArc: Math.PI / 2.4, knockback: 220, hitstop: 2, screenShake: 2 },
      { damage: 22, poiseDamage: 10, douqiGain: 15, lunge: 160, range: 74, angleArc: Math.PI / 2.3, knockback: 280, hitstop: 3, screenShake: 3 },
      { damage: 36, poiseDamage: 20, douqiGain: 22, lunge: 240, range: 90, angleArc: Math.PI / 1.9, knockback: 620, hitstop: 5, screenShake: 6 }
    ]
  },

  // 身法闪避（含极限闪避判定，不耗斗气）
  space: {
    id: 'space',
    name: '身法闪避',
    key: 'Space',
    cooldown: 1.25,
    dashDistance: 720,
    iFrameDuration: 0.28,
    perfectDodgeDouqiGain: 25
  },

  // 黄阶高级斗技：吸掌（拉扯聚怪 + 克制远程弩手）
  q: {
    id: 'q',
    name: '吸掌',
    key: 'KeyQ',
    cooldown: 3.2,
    douqiCost: 18,
    range: 300,
    angleArc: Math.PI / 2.8, // ~64度扇形
    pullForce: 1250,
    stunDuration: 0.7,
    damage: 18,
    poiseDamage: 12,
    effectColor: '#00f0ff'
  },

  // 玄阶高级斗技：八极崩（贴身寸劲爆发 + 高额破韧 + 8重暗劲）
  e: {
    id: 'e',
    name: '八极崩',
    key: 'KeyE',
    cooldown: 5.5,
    douqiCost: 35,
    range: 92,
    angleArc: Math.PI / 2.0,
    initialDamage: 65,
    poiseDamage: 55,
    knockback: 1300,
    hitstop: 8,
    screenShake: 16,
    darkForceTicks: 8,
    darkForceTickInterval: 0.08,
    darkForceTickDamage: 16,
    darkForcePoiseDamage: 6, // 8段暗劲额外削韧48，总削韧103，需配合普攻/两次爆发破除200霸体
    darkForceDelay: 0.85,
    effectColor: '#ff3838'
  },

  // 玄阶中级斗技：吹火掌（扇形轰飞 + 真实3秒灼烧DoT）
  r: {
    id: 'r',
    name: '吹火掌',
    key: 'KeyR',
    cooldown: 4.5,
    douqiCost: 28,
    range: 340,
    angleArc: Math.PI / 2.6,
    damage: 42,
    poiseDamage: 22,
    knockback: 1350,
    burnDuration: 3.0,
    burnTickInterval: 1.0,
    burnTickDamage: 10,
    effectColor: '#ff9f1a'
  }
};
