import { describe, it, expect } from 'vitest';
import {
  calculatePlayerAttackDamage,
  calculateSkillDamage,
  calculateBossIncomingDamage,
  BOSS_POISE_BROKEN_MULT,
  RUOLIN_LIGHT_SHIELD_MULT
} from '../src/systems/combat/DamageCalculator.js';
import { Boss } from '../src/entities/Boss.js';
import { Enemy } from '../src/entities/Enemy.js';
import { globalEvents } from '../src/core/EventBus.js';

describe('T3: Combat DamageCalculator, DarkForce & Boss Poise', () => {
  it('computes deterministic attack damage with injectable rng', () => {
    const noCrit = calculatePlayerAttackDamage({
      baseDamage: 36,
      attackMult: 1.25,
      critChance: 0.2,
      basePoise: 20,
      rulerPoiseMult: 1.8,
      rng: () => 0.99
    });
    expect(noCrit.isSoulCrit).toBe(false);
    expect(noCrit.damage).toBe(45);
    expect(noCrit.poiseDamage).toBe(36);

    const withCrit = calculatePlayerAttackDamage({
      baseDamage: 36,
      attackMult: 1.25,
      critChance: 0.2,
      isBurnMasteryActive: true,
      isTargetBurning: true,
      isWeakened: true,
      basePoise: 20,
      rulerPoiseMult: 1.0,
      rng: () => 0.01
    });
    expect(withCrit.isSoulCrit).toBe(true);
    // 45 * 1.35 = 61 -> * 1.25 = 76 -> * 1.5 = 114
    expect(withCrit.damage).toBe(114);
    expect(withCrit.poiseDamage).toBe(26);
  });

  it('computes Q->R vacuum combo and Octane Blast darkForce mark scaling accurately', () => {
    const combo = calculateSkillDamage({
      baseDamage: 42,
      attackMult: 1.0,
      isVacuumCombo: true,
      basePoise: 22
    });
    expect(combo.damage).toBe(Math.round(42 * 1.45));
    expect(combo.poiseDamage).toBe(22 + 35);

    const octane = calculateSkillDamage({
      baseDamage: 65,
      attackMult: 1.4,
      darkForceMarks: 6,
      basePoise: 55,
      poiseBonus: 20
    });
    expect(octane.damage).toBe(Math.round(65 * 1.4 * (1 + 6 * 0.18)));
    expect(octane.poiseDamage).toBe(55 + 20 + 6 * 14);
  });

  it('applies Ruolin water shield only to light hits and applies 1.4x poise-broken vulnerability', () => {
    const lightHit = calculateBossIncomingDamage({
      rawAmount: 50,
      isRuolin: true,
      isPoiseBroken: false,
      isHeavy: false,
      poiseDamage: 10
    });
    expect(lightHit.shielded).toBe(true);
    expect(lightHit.actualDamage).toBe(Math.round(50 * RUOLIN_LIGHT_SHIELD_MULT));

    const heavyHit = calculateBossIncomingDamage({
      rawAmount: 50,
      isRuolin: true,
      isPoiseBroken: false,
      isHeavy: true,
      poiseDamage: 55
    });
    expect(heavyHit.shielded).toBe(false);
    expect(heavyHit.actualDamage).toBe(50);

    const brokenHit = calculateBossIncomingDamage({
      rawAmount: 50,
      isRuolin: true,
      isPoiseBroken: true,
      isHeavy: false,
      poiseDamage: 20
    });
    expect(brokenHit.shielded).toBe(false);
    expect(brokenHit.actualDamage).toBe(Math.round(50 * BOSS_POISE_BROKEN_MULT));
    expect(brokenHit.actualPoiseDamage).toBe(0);
  });

  it('settles Octane Blast 8 darkForce ticks as heavy hits (bypassing Ruolin light shield) and emits darkForceDetonate', () => {
    const boss = new Boss(0, 0, 'ruolin');
    const startHp = boss.hp;
    const startPoise = boss.poise;

    let detonateEvents = 0;
    const unsub = globalEvents.on('darkForceDetonate', () => {
      detonateEvents++;
    });

    boss.buffs.push({
      type: 'darkForce',
      timer: 0.05,
      ticks: 8,
      interval: 0.08,
      tickDamage: 16,
      poiseDamage: 6
    });

    // Advance 10 steps of 0.1s so all 8 ticks settle
    for (let i = 0; i < 12; i++) {
      boss._updateBuffs(0.1);
    }
    unsub();

    expect(detonateEvents).toBe(8);
    expect(startHp - boss.hp).toBe(16 * 8); // Full 128 damage, NOT reduced by 60% water shield!
    expect(startPoise - boss.poise).toBe(6 * 8);
  });

  it('breaks Boss poise, applies 1.4x damage, recovers poise after timer, and ignores damage once dead', () => {
    const boss = new Boss(0, 0, 'jialienu');
    boss.takeDamage(100, true, null, 200, true);
    expect(boss.isPoiseBroken).toBe(true);
    expect(boss.poise).toBe(0);

    const hpBeforeVuln = boss.hp;
    boss.takeDamage(100, true, null, 50, true);
    expect(hpBeforeVuln - boss.hp).toBe(140);

    // Recover poise after 4.2s
    boss.update(4.3, null, []);
    expect(boss.isPoiseBroken).toBe(false);
    expect(boss.poise).toBe(boss.maxPoise);

    // Kill boss and confirm dead boss ignores further damage / does not re-emit bossDied
    let deathCount = 0;
    const unsub = globalEvents.on('bossDied', () => {
      deathCount++;
    });
    boss.takeDamage(9999, true, null, 0, true);
    boss.takeDamage(9999, true, null, 0, true);
    unsub();

    expect(boss.isDead).toBe(true);
    expect(deathCount).toBe(1);
  });

  it('stops buff ticks cleanly when an Enemy dies mid-darkForce', () => {
    const wolf = new Enemy(0, 0, 'wolf');
    wolf.hp = 20;
    wolf.buffs.push({
      type: 'darkForce',
      timer: 0.01,
      ticks: 8,
      interval: 0.05,
      tickDamage: 16,
      poiseDamage: 6
    });

    let deathCount = 0;
    const unsub = globalEvents.on('enemyDied', () => {
      deathCount++;
    });
    for (let i = 0; i < 10; i++) {
      if (!wolf.isDead) wolf._updateBuffs(0.1);
    }
    unsub();

    expect(wolf.isDead).toBe(true);
    expect(deathCount).toBe(1);
  });
});
