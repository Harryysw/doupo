import { describe, it, expect } from 'vitest';
import { MapManager } from '../src/core/MapManager.js';

describe('T5: MapManager Collision & Boundary Resolution', () => {
  it('clamps entities strictly inside zone bounds', () => {
    const mm = new MapManager();
    mm.setZone('test', { minX: -200, maxX: 200, minY: -150, maxY: 150 }, []);
    const entity = { x: 999, y: -999, radius: 16 };
    mm.resolveEntityCollision(entity);
    expect(entity.x).toBe(184);
    expect(entity.y).toBe(-134);
  });

  it('pushes entity out of rectangular obstacles along the minimum penetration axis when center is inside', () => {
    const mm = new MapManager();
    // Wide horizontal wall centered at (0, 0): width 200, height 40 (top=-20, bottom=20)
    mm.setZone('test', { minX: -400, maxX: 400, minY: -400, maxY: 400 }, [
      { x: 0, y: 0, width: 200, height: 40 }
    ]);

    // Entity slightly above center (0, -5): nearest edge is TOP (-20), not +X (+100)!
    const eTop = { x: 0, y: -5, radius: 14 };
    mm.resolveEntityCollision(eTop);
    expect(Number.isFinite(eTop.x)).toBe(true);
    expect(Number.isFinite(eTop.y)).toBe(true);
    expect(eTop.x).toBe(0);
    expect(eTop.y).toBe(-34); // -20 - 14

    // Entity slightly below center (0, 6): nearest edge is BOTTOM (+20)
    const eBottom = { x: 0, y: 6, radius: 14 };
    mm.resolveEntityCollision(eBottom);
    expect(eBottom.x).toBe(0);
    expect(eBottom.y).toBe(34); // +20 + 14
  });

  it('respects solid crates and ignores destroyed crates', () => {
    const mm = new MapManager();
    mm.setZone('test', { minX: -300, maxX: 300, minY: -300, maxY: 300 }, []);
    const aliveCrate = { propType: 'crate', x: 0, y: 0, radius: 20, isSolid: true, isDead: false };
    const e1 = { x: 25, y: 0, radius: 14 };
    mm.resolveEntityCollision(e1, [aliveCrate]);
    expect(e1.x).toBeGreaterThanOrEqual(34);

    const deadCrate = { ...aliveCrate, isDead: true };
    const e2 = { x: 25, y: 0, radius: 14 };
    mm.resolveEntityCollision(e2, [deadCrate]);
    expect(e2.x).toBe(25);
  });

  it('detects wall and obstacle hits via isPointBlocked for projectiles', () => {
    const mm = new MapManager();
    mm.setZone('test', { minX: -200, maxX: 200, minY: -200, maxY: 200 }, [
      { x: 50, y: 50, width: 60, height: 60 }
    ]);
    expect(mm.isPointBlocked(0, 0, 5)).toBe(false);
    expect(mm.isPointBlocked(50, 50, 5)).toBe(true);
    expect(mm.isPointBlocked(198, 0, 5)).toBe(true);
  });
});
