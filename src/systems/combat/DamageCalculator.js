/**
 * 统一战斗伤害与破韧纯函数结算模块 (DamageCalculator)
 * 结算顺序：基础伤害 -> 境界/功法/武器倍率 -> 技能熟练/暗劲/组合技 -> 暴击 -> 易伤 -> Boss水幕减伤/破韧易伤
 */

export const BOSS_POISE_BROKEN_MULT = 1.4;
export const RUOLIN_LIGHT_SHIELD_MULT = 0.4;
export const WEAKENED_VULN_MULT = 1.5;
export const SOUL_CRIT_MULT = 1.35;
export const BURN_MASTERY_MULT = 1.25;
export const AMBUSH_MULT = 2.0;
export const VACUUM_COMBO_MULT = 1.45;
export const DARK_FORCE_MARK_STEP = 0.18;

/**
 * 普攻 / 蓄力 / 弹反反击伤害与削韧计算
 */
export function calculatePlayerAttackDamage({
  baseDamage,
  attackMult = 1.0,
  critChance = 0.05,
  isBurnMasteryActive = false,
  isTargetBurning = false,
  isWeakened = false,
  isAmbush = false,
  basePoise = 10,
  rulerPoiseMult = 1.0,
  rng = Math.random
}) {
  const scaledBase = Math.round(baseDamage * attackMult);
  const isSoulCrit = rng() < critChance;
  let damage = isSoulCrit ? Math.round(scaledBase * SOUL_CRIT_MULT) : scaledBase;

  if (isBurnMasteryActive && isTargetBurning) {
    damage = Math.round(damage * BURN_MASTERY_MULT);
  }
  if (isWeakened) {
    damage = Math.round(damage * WEAKENED_VULN_MULT);
  }
  if (isAmbush) {
    damage = Math.round(damage * AMBUSH_MULT);
  }

  const rawPoise = Math.round(basePoise * rulerPoiseMult);
  const poiseDamage = isSoulCrit ? Math.round(rawPoise * 1.3) : rawPoise;

  return {
    damage: Math.max(1, damage),
    poiseDamage: Math.max(0, poiseDamage),
    isSoulCrit
  };
}

/**
 * 斗技（Q吸掌 / E八极崩 / R吹火掌）伤害与削韧计算
 */
export function calculateSkillDamage({
  baseDamage,
  attackMult = 1.0,
  skillScale = 1.0,
  darkForceMarks = 0,
  isWeakened = false,
  isVacuumCombo = false,
  basePoise = 0,
  poiseBonus = 0,
  markPoisePerStack = 14,
  comboPoiseBonus = 35
}) {
  const markMult = 1 + Math.max(0, darkForceMarks) * DARK_FORCE_MARK_STEP;
  let damage = Math.round(
    baseDamage * attackMult * skillScale * markMult * (isWeakened ? WEAKENED_VULN_MULT : 1.0)
  );
  let poiseDamage = Math.max(0, basePoise) + Math.max(0, poiseBonus) + Math.max(0, darkForceMarks) * markPoisePerStack;

  if (isVacuumCombo) {
    damage = Math.round(damage * VACUUM_COMBO_MULT);
    poiseDamage += comboPoiseBonus;
  }

  return {
    damage: Math.max(1, damage),
    poiseDamage: Math.max(0, poiseDamage)
  };
}

/**
 * Boss 承伤与削韧结算（统一处理若琳水幕轻击减伤与破韧 1.4x 易伤）
 */
export function calculateBossIncomingDamage({
  rawAmount,
  isRuolin = false,
  isPoiseBroken = false,
  isHeavy = false,
  poiseDamage = null
}) {
  let effectiveRaw = rawAmount;
  let shielded = false;

  if (isRuolin && !isPoiseBroken && !isHeavy) {
    effectiveRaw = rawAmount * RUOLIN_LIGHT_SHIELD_MULT;
    shielded = true;
  }

  const actualDamage = Math.max(
    1,
    Math.round(isPoiseBroken ? effectiveRaw * BOSS_POISE_BROKEN_MULT : effectiveRaw)
  );
  const actualPoiseDamage = isPoiseBroken
    ? 0
    : (poiseDamage !== null && poiseDamage !== undefined ? Math.max(0, poiseDamage) : Math.round(rawAmount * 0.35));

  return {
    actualDamage,
    actualPoiseDamage,
    shielded
  };
}
