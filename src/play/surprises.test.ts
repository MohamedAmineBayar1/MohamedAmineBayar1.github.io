import { describe, expect, it } from 'vitest';
import { CATS, ORANGES, PET_REACH, PICK_REACH, near } from './surprises';
import { START, doorOf, findPath, isSolid, placeAt } from './world';
import { STOP_MS, TOUR, TOUR_SPEED } from './tour';
import { PLACES } from './places';

describe('surprises', () => {
  it('every orange lies on open ground and can be reached on foot', () => {
    for (const o of ORANGES) {
      expect(isSolid(o.at.x, o.at.y)).toBe(false);
      expect(near(findPath(START, o.at).at(-1)!, o.at, PICK_REACH)).toBe(true);
      expect(near(START, o.at, PICK_REACH * 2)).toBe(false);
    }
  });
  it('every cat can be reached, away from doors', () => {
    for (const c of CATS) {
      const end = findPath(START, c.at).at(-1)!;
      expect(near(end, c.at, PET_REACH)).toBe(true);
      expect(placeAt(end)).toBeNull();
    }
  });
});

describe('tour', () => {
  it('visits every place once and shows a result for each', () => {
    expect(TOUR.map((s) => s.id).sort()).toEqual(PLACES.map((p) => p.id).sort());
    for (const s of TOUR) expect(s.value && s.label && s.title).toBeTruthy();
  });
  it('takes about 30 seconds', () => {
    let at = START;
    let walk = 0;
    for (const s of TOUR) {
      for (const p of findPath(at, doorOf(s.id))) {
        walk += Math.hypot(p.x - at.x, p.y - at.y);
        at = p;
      }
    }
    const seconds = walk / TOUR_SPEED + (TOUR.length * STOP_MS) / 1000;
    expect(seconds).toBeGreaterThan(24);
    expect(seconds).toBeLessThan(34);
  });
});
