import { describe, expect, it } from 'vitest';
import { BUILDINGS, BIG_TREE, START, TILE, WORLD_H, WORLD_W, buildingAt, doorOf, findPath, isSolid, moveBy, placeAt } from './world';

const end = (to: { x: number; y: number }) => findPath(START, to).at(-1) ?? START;

describe('town', () => {
  it('starts on open ground, away from every door', () => {
    expect(isSolid(START.x, START.y)).toBe(false);
    expect(placeAt(START)).toBeNull();
  });

  it.each(BUILDINGS.map((b) => b.id))('can walk from the start and from every door to %s', (id) => {
    for (const from of [START, ...BUILDINGS.map((b) => doorOf(b.id))]) {
      expect(placeAt(findPath(from, doorOf(id)).at(-1) ?? from)).toBe(id);
    }
  });

  it('walks a path without being blocked by its own collisions', () => {
    for (const b of BUILDINGS) {
      let pos = START;
      for (const next of findPath(START, doorOf(b.id))) {
        for (let i = 0; i < 40 && Math.hypot(next.x - pos.x, next.y - pos.y) > 0.5; i++) {
          const gap = Math.hypot(next.x - pos.x, next.y - pos.y);
          const s = Math.min(4, gap) / gap;
          pos = moveBy(pos, (next.x - pos.x) * s, (next.y - pos.y) * s);
        }
        expect(Math.hypot(next.x - pos.x, next.y - pos.y)).toBeLessThan(1);
      }
      expect(placeAt(pos)).toBe(b.id);
    }
  });

  it('ends on walkable ground for taps on buildings, the big tree, the sea and outside the map', () => {
    const taps = [
      ...BUILDINGS.map((b) => ({ x: (b.col + 1) * TILE, y: (b.row + 1) * TILE })),
      { x: (BIG_TREE.col + 1) * TILE, y: (BIG_TREE.row + 1) * TILE },
      { x: 600, y: WORLD_H - 10 },
      { x: -500, y: -500 },
      { x: WORLD_W + 500, y: WORLD_H + 500 },
    ];
    for (const tap of taps) expect(isSolid(end(tap).x, end(tap).y)).toBe(false);
  });

  it('stops at walls and slides along them', () => {
    const er = BUILDINGS[0];
    const below = { x: (er.col + 1.5) * TILE, y: (er.row + er.h) * TILE + 8 };
    const moved = moveBy(below, 5, -10);
    expect(moved.y).toBe(below.y);
    expect(moved.x).toBe(below.x + 5);
  });

  it('walks around the big tree when heading straight up from the start', () => {
    let pos = START;
    for (let i = 0; i < 300; i++) pos = moveBy(pos, 0, -4);
    expect(placeAt(pos)).toBe('school');
  });

  it('knows which building was tapped', () => {
    expect(buildingAt({ x: 6 * TILE, y: 7 * TILE })).toBe('er');
    expect(buildingAt(START)).toBeNull();
  });
});
