/**
 * 敌人属性与行为配置表 (策划专区)
 */
export const EnemiesConfig = {
  // 试炼木桩 (教学/沙袋)
  dummy: {
    type: 'dummy',
    name: '萧家试炼木桩',
    maxHp: 180,
    speed: 0,
    size: 20,
    color: '#a0522d',
    exp: 10,
    canMove: false,
    poise: 9999
  },

  // 后山初阶魔兽：赤尾野狼
  wolf: {
    type: 'wolf',
    name: '后山赤尾狼',
    maxHp: 70,
    speed: 175,
    size: 15,
    color: '#d63031',
    damage: 10,
    attackRange: 42,
    attackCooldown: 1.2
  },

  // 萧家陪练子弟
  student: {
    type: 'student',
    name: '萧家子弟',
    maxHp: 80,
    speed: 130,
    size: 16,
    color: '#3867d6',
    damage: 8,
    attackRange: 35,
    attackCooldown: 1.5
  },

  // 精英：萧宁
  xiaoning: {
    type: 'xiaoning',
    name: '萧家天骄·萧宁',
    isElite: true,
    maxHp: 320,
    speed: 160,
    size: 20,
    color: '#8854d0',
    damage: 18,
    attackRange: 45,
    attackCooldown: 1.8,
    specialSkill: 'woodFist', // 木石拳：矩形蓄力冲刺
    specialCooldown: 4.5
  },

  // 加列家族护卫 (前排刀手)
  guard: {
    type: 'guard',
    name: '加列家族刀手',
    maxHp: 120,
    speed: 140,
    size: 17,
    color: '#eb3b5a',
    damage: 12,
    attackRange: 38,
    attackCooldown: 1.3
  },

  // 加列家族弩手 (后排远程)
  archer: {
    type: 'archer',
    name: '加列家族弩手',
    maxHp: 65,
    speed: 100,
    size: 15,
    color: '#20bf6b',
    damage: 15,
    attackRange: 360,
    keepDistance: 220, // 风筝距离
    attackCooldown: 2.5
  },

  // 关底 Boss：加列怒 (一星斗师)
  jialienu: {
    type: 'jialienu',
    isBoss: true,
    name: '加列怒 (一星斗师)',
    maxHp: 950,
    maxPoise: 180, // 霸体护甲值：非破韧状态下不受击退和硬直
    speed: 110,
    size: 26,
    color: '#fc5c65',
    damage: 26,
    attackRange: 55,
    attackCooldown: 2.0,
    skills: [
      { name: '裂地震击', cooldown: 5.0, warningDuration: 0.6, radius: 120, damage: 35 }
    ]
  }
};
