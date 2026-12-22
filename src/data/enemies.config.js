/**
 * 敌人属性与行为配置表 (策划专区)
 * 全部近战/精英/Boss均配备攻击前摇(windupDuration)，确保动作可预判、可闪避
 */
export const EnemiesConfig = {
  // 试炼木桩 (教学/练招沙袋，不计入强制清怪条件)
  dummy: {
    type: 'dummy',
    name: '萧家试炼木桩',
    maxHp: 300,
    speed: 0,
    size: 20,
    color: '#a0522d',
    exp: 0,
    canMove: false,
    isOptional: true,
    poise: 9999
  },

  // 后山初阶魔兽：赤尾野狼
  wolf: {
    type: 'wolf',
    name: '后山赤尾狼',
    maxHp: 85,
    speed: 170,
    size: 15,
    color: '#d63031',
    damage: 11,
    attackRange: 44,
    attackCooldown: 1.35,
    windupDuration: 0.36
  },

  // 萧家陪练子弟
  student: {
    type: 'student',
    name: '萧家子弟',
    maxHp: 110,
    speed: 135,
    size: 16,
    color: '#3867d6',
    damage: 10,
    attackRange: 40,
    attackCooldown: 1.5,
    windupDuration: 0.4
  },

  // 精英：萧宁（服用增气丹，具备带预警线的木石拳冲锋）
  xiaoning: {
    type: 'xiaoning',
    name: '萧家天骄·萧宁',
    isElite: true,
    maxHp: 460,
    speed: 160,
    size: 21,
    color: '#8854d0',
    damage: 18,
    attackRange: 48,
    attackCooldown: 1.65,
    windupDuration: 0.38,
    specialSkill: 'woodFist',
    specialCooldown: 4.8,
    chargeWindup: 0.65,
    chargeDuration: 0.34,
    chargeRecovery: 0.45,
    chargeSpeed: 560,
    chargeDamage: 28
  },

  // 加列家族护卫 (前排刀手)
  guard: {
    type: 'guard',
    name: '加列家族刀手',
    maxHp: 150,
    speed: 145,
    size: 17,
    color: '#eb3b5a',
    damage: 15,
    attackRange: 42,
    attackCooldown: 1.35,
    windupDuration: 0.38
  },

  // 加列家族弩手 (后排远程，带瞄准前摇)
  archer: {
    type: 'archer',
    name: '加列家族弩手',
    maxHp: 85,
    speed: 105,
    size: 15,
    color: '#20bf6b',
    damage: 14,
    attackRange: 380,
    keepDistance: 230,
    attackCooldown: 2.4,
    windupDuration: 0.45,
    projectileSpeed: 390
  },

  // 精英：一品炼药师·柳席（远程毒火药粉攻击，夜袭暗杀核心目标）
  liuxi: {
    type: 'liuxi',
    name: '一品炼药师·柳席',
    isElite: true,
    maxHp: 310,
    speed: 118,
    size: 19,
    color: '#a55eea',
    damage: 18,
    attackRange: 380,
    keepDistance: 215,
    attackCooldown: 1.95,
    windupDuration: 0.42,
    projectileSpeed: 420
  },

  // 第一章终局切磋 Boss：迦南学院若琳导师 (压制实力至斗师考校)
  ruolin: {
    type: 'ruolin',
    isBoss: true,
    name: '若琳导师 (迦南学院 · 考校)',
    maxHp: 1350,
    maxPoise: 220,
    speed: 138,
    size: 25,
    color: '#0984e3',
    damage: 22,
    attackRange: 62,
    attackCooldown: 1.65,
    windupDuration: 0.42,
    smashCooldown: 4.5,
    smashWarningDuration: 0.78,
    smashRadius: 135,
    smashDamage: 34
  },

  // 关底 Boss：加列怒 (一星斗师，二阶段狂暴)
  jialienu: {
    type: 'jialienu',
    isBoss: true,
    name: '加列怒 (一星斗师)',
    maxHp: 1200,
    maxPoise: 200,
    speed: 120,
    size: 27,
    color: '#fc5c65',
    damage: 24,
    attackRange: 58,
    attackCooldown: 1.85,
    windupDuration: 0.42,
    smashCooldown: 4.8,
    smashWarningDuration: 0.78,
    smashRadius: 130,
    smashDamage: 38
  }
};
