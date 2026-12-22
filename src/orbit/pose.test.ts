import { describe, expect, it } from 'vitest';
import { ITEMS } from './items';
import { CARD_RATIO, carry, damp, detailPose, galleryPose, hits, orbitPose, placeOf, portraitBox, project, tagAlpha } from './pose';

const SIZES = [{ w: 1920, h: 1080 }, { w: 1366, h: 720 }, { w: 1024, h: 768 }, { w: 390, h: 844 }, { w: 360, h: 640 }];

describe('scroll position', () => {
  it('goes from the hero to the first project, then through the others', () => {
    expect(placeOf(0, 8)).toEqual({ gallery: 0, index: 0 });
    expect(placeOf(1, 8)).toEqual({ gallery: 1, index: 0 });
    expect(placeOf(4.5, 8)).toEqual({ gallery: 1, index: 3.5 });
    expect(placeOf(20, 8)).toEqual({ gallery: 1, index: 7 });
  });
});

describe.each(SIZES)('poses at $w × $h', (v) => {
  it('puts the front of the ring nearer and lower than the back', () => {
    const front = orbitPose(v, 0);
    const back = orbitPose(v, Math.PI);
    expect(front.z).toBeGreaterThan(0);
    expect(back.z).toBeLessThan(0);
    expect(front.y).toBeGreaterThan(back.y);
  });

  it.each([['gallery', galleryPose(v, 0)], ['detail', detailPose(v)]])('keeps the %s card inside the window', (_n, p) => {
    const a = project(v, p, 0, 0);
    const b = project(v, p, 1, 1);
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeGreaterThanOrEqual(60);
    expect(b.x).toBeLessThanOrEqual(v.w);
    expect(b.y).toBeLessThanOrEqual(v.h);
    expect((b.y - a.y) / (b.x - a.x)).toBeCloseTo(CARD_RATIO, 3);
  });

  it('moves the ring a little, and only a little, with the mouse', () => {
    const far = [];
    for (let a = 0; a < 6.28; a += 0.2) {
      const still = orbitPose(v, a);
      const moved = orbitPose(v, a, { x: 1, y: 1 });
      far.push(Math.hypot(moved.x - still.x, moved.y - still.y));
    }
    expect(Math.max(...far)).toBeGreaterThan(12);
    expect(Math.max(...far)).toBeLessThan(v.h * 0.1);
  });

  it('carries the cards along the ring the way the mouse moves', () => {
    const at = (angle: number, turn: number) => {
      const a = orbitPose(v, angle);
      const b = orbitPose(v, angle + turn);
      return { x: b.x - a.x, y: b.y - a.y };
    };
    expect(at(0, carry(v, 50, 0, v.w / 2)).x).toBeGreaterThan(0);
    expect(at(0, carry(v, -50, 0, v.w / 2)).x).toBeLessThan(0);
    expect(at(Math.PI / 2, carry(v, 0, -50, v.w)).y).toBeLessThan(0);
    expect(at(-Math.PI / 2, carry(v, 0, -50, 0)).y).toBeLessThan(0);
    // There and back again leaves the ring where it was.
    expect(carry(v, 80, 0, 100) + carry(v, -80, 0, 100)).toBeCloseTo(0);
  });

  it('finds the card under the pointer', () => {
    const p = orbitPose(v, 0.7);
    const mid = project(v, p, 0.5, 0.5);
    expect(hits(v, p, mid.x, mid.y)).toBe(true);
    expect(hits(v, p, mid.x + p.w * 1.2, mid.y)).toBe(false);
  });

  it('stands the portrait on the bottom edge', () => {
    const box = portraitBox(v);
    expect(box.top + box.h).toBeCloseTo(v.h);
    expect(box.top).toBeGreaterThan(80);
  });
});

it('damps the same way at any frame rate', () => {
  let slow = 0;
  let fast = 0;
  for (let i = 0; i < 30; i++) slow = damp(slow, 1, 6, 1 / 30);
  for (let i = 0; i < 144; i++) fast = damp(fast, 1, 6, 1 / 144);
  expect(slow).toBeCloseTo(fast, 6);
});

it('has eight different projects', () => {
  expect(new Set(ITEMS.map((i) => i.project.id)).size).toBe(8);
});

it('names the front cards only, and just one at a time on a phone', () => {
  const named = (w: number, turn: number) =>
    Array.from({ length: 8 }, (_, i) => tagAlpha({ w, h: 720 }, turn + (i / 8) * Math.PI * 2)).filter((a) => a > 0.02).length;
  for (let turn = 0; turn < Math.PI * 2; turn += 0.02) {
    expect(named(1366, turn)).toBeGreaterThanOrEqual(2);
    expect(named(1366, turn)).toBeLessThanOrEqual(3);
    expect(named(390, turn)).toBeLessThanOrEqual(1);
  }
});
