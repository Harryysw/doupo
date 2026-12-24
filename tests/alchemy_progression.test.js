import { describe, it, expect } from 'vitest';
import { AlchemySystem, evaluateAlchemyQuality } from '../src/systems/AlchemySystem.js';
import { RealmsConfig, REALM_ORDER, isRealmAtLeast } from '../src/data/realms.config.js';
import { Player } from '../src/entities/Player.js';
import { globalEvents } from '../src/core/EventBus.js';

describe('T4: AlchemySystem & Realm Progression', () => {
  it('evaluates 4-tier explainable alchemy quality cleanly', () => {
    expect(evaluateAlchemyQuality(0).quality).toBe('perfect');
    expect(evaluateAlchemyQuality(14.9).quality).toBe('perfect');
    expect(evaluateAlchemyQuality(20).quality).toBe('superior');
    expect(evaluateAlchemyQuality(45).quality).toBe('good');
    expect(evaluateAlchemyQuality(75).quality).toBe('normal');
  });

  it('completes alchemy via dt-driven timer without setTimeout and passes recipeName', () => {
    const alchemy = new AlchemySystem();
    let result = null;
    let resumed = 0;
    const unsub = globalEvents.on('resumeGame', () => {
      resumed++;
    });

    alchemy.start((res) => {
      result = res;
    }, { soulPower: 60, recipeName: '凝血散' });

    expect(alchemy.isActive).toBe(true);
    // Hold temperature inside ideal zone directly and advance dt
    for (let i = 0; i < 60; i++) {
      if (alchemy.finishTimer === 0) {
        alchemy.temperature = 55;
        alchemy.isHeating = false;
      }
      alchemy.update(0.1);
    }
    unsub();

    expect(alchemy.isActive).toBe(false);
    expect(result).toBeTruthy();
    expect(result.quality).toBe('perfect');
    expect(result.recipeName).toBe('凝血散');
    expect(resumed).toBe(1);
  });

  it('resets cleanly after explosion via dt-driven explodeTimer and supports cancel() resuming game', () => {
    const alchemy = new AlchemySystem();
    let cancelled = false;
    let resumed = 0;
    const unsub = globalEvents.on('resumeGame', () => {
      resumed++;
    });

    alchemy.start(() => {}, {
      recipeName: '凝血散',
      onCancel: () => {
        cancelled = true;
      }
    });

    // Force overheat to trigger explode
    alchemy.temperature = 96;
    alchemy.isHeating = true;
    for (let i = 0; i < 30 && alchemy.explodeTimer === 0; i++) {
      alchemy.update(0.1);
    }
    expect(alchemy.explodeTimer).toBeGreaterThan(0);
    expect(alchemy.isLocked).toBe(true);

    // Advance dt past 1.3s to auto-reset cauldron
    alchemy.update(1.4);
    expect(alchemy.isLocked).toBe(false);
    expect(alchemy.progress).toBe(0);
    expect(alchemy.scorch).toBe(0);

    // Cancel mid-alchemy and confirm game resumes cleanly
    alchemy.cancel();
    unsub();
    expect(alchemy.isActive).toBe(false);
    expect(cancelled).toBe(true);
    expect(resumed).toBe(1);
  });

  it('enforces continuous realm ladder qi_3 -> douzhe_1 and qi_pill breakthrough gate', () => {
    expect(REALM_ORDER).toEqual(['qi_3', 'qi_4', 'qi_5', 'qi_6', 'qi_7', 'qi_8', 'qi_9', 'douzhe_1']);
    expect(isRealmAtLeast('qi_7', 'qi_5')).toBe(true);
    expect(isRealmAtLeast('qi_4', 'qi_7')).toBe(false);

    const player = new Player(0, 0);
    expect(player.realmId).toBe('qi_3');

    // Fill exp and break through qi_3 -> qi_4
    player.gainExp(RealmsConfig.qi_3.expToNext, '测试修炼');
    const mockInv = {
      items: {},
      hasItem(id, qty = 1) {
        return (this.items[id] || 0) >= qty;
      },
      removeItem(id, qty = 1) {
        this.items[id] = Math.max(0, (this.items[id] || 0) - qty);
      }
    };
    const r1 = player.attemptBreakthrough(mockInv);
    expect(r1.ok).toBe(true);
    expect(player.realmId).toBe('qi_4');

    // At qi_9, breakthrough to douzhe_1 requires qi_pill
    player.setRealm('qi_9', true);
    player.gainExp(RealmsConfig.qi_9.expToNext, '九段圆满');
    const blocked = player.attemptBreakthrough(mockInv);
    expect(blocked.ok).toBe(false);

    mockInv.items.qi_pill = 1;
    const passed = player.attemptBreakthrough(mockInv);
    expect(passed.ok).toBe(true);
    expect(player.realmId).toBe('douzhe_1');
    expect(mockInv.items.qi_pill).toBe(0);
  });
});
