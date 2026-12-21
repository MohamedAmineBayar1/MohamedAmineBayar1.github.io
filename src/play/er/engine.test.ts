import { describe, expect, it } from 'vitest';
import { BEDS, INFO, LEVELS, RULE_EVERY_MS, SHIFT_MS, advance, assign, canTreat, isOver, makeShift, playRule, result, start, waiting, type Level, type Patient } from './engine';

const one = (level: Level): Patient[] => [{ id: 0, level, arriveAt: 0 }];

/** Baseline: longest wait first, any bed that fits. */
function firstCome(patients: Patient[]) {
  let s = start(patients);
  while (!isOver(s)) {
    s = advance(s, RULE_EVERY_MS);
    outer: for (const p of waiting(s)) {
      for (const bed of [3, 1, 2, 0]) {
        const next = assign(s, p.id, bed);
        if (next !== s) {
          s = next;
          break outer;
        }
      }
    }
  }
  return result(s);
}

describe('ER shift', () => {
  it('gives the same patients for the same seed, and others for another', () => {
    expect(makeShift(7)).toEqual(makeShift(7));
    expect(makeShift(7)).not.toEqual(makeShift(8));
  });

  it('is always playable: shares add up, arrivals in order and inside the shift, one level 1', () => {
    expect(LEVELS.reduce((sum, l) => sum + INFO[l].share, 0)).toBeCloseTo(1);
    for (let seed = 0; seed < 200; seed++) {
      const shift = makeShift(seed);
      expect(shift.some((p) => p.level === '1')).toBe(true);
      expect(shift[0].arriveAt).toBe(0);
      shift.forEach((p, i) => expect(p.arriveAt).toBeGreaterThanOrEqual(shift[i - 1]?.arriveAt ?? 0));
      expect(shift.at(-1)!.arriveAt).toBeLessThan(SHIFT_MS - 5000);
    }
  });

  it('keeps level 1 in resuscitation and fast track for levels 4 and 5', () => {
    expect(BEDS.filter((b) => canTreat('1', b.kind)).map((b) => b.name)).toEqual(['Resuscitation']);
    expect(LEVELS.filter((l) => canTreat(l, 'fast'))).toEqual(['4', '5']);
  });

  it('refuses a wrong or busy bed, and frees it after care', () => {
    const patients: Patient[] = [{ id: 0, level: '1', arriveAt: 0 }, { id: 1, level: '2', arriveAt: 0 }];
    const s = start(patients);
    expect(assign(s, 0, 1)).toBe(s);
    const busy = assign(s, 0, 0);
    expect(assign(busy, 1, 0)).toBe(busy);
    expect(advance(busy, INFO['1'].care).beds[0]).toBeNull();
  });

  it('gives full points on time, half when late, none when never seen', () => {
    expect(result(assign(start(one('2')), 0, 1)).points).toBe(70);
    expect(result(assign(advance(start(one('2')), INFO['2'].target + 1), 0, 1)).points).toBe(35);
    expect(result(advance(start(one('2')), 99_000)).points).toBe(0);
  });

  it('ends at 60 seconds and accepts no move after', () => {
    const s = advance(start(one('5')), 99_000);
    expect(s.now).toBe(SHIFT_MS);
    expect(assign(s, 0, 3)).toBe(s);
  });

  it('the rule beats first come, first served on average, without a perfect score', () => {
    let rule = 0;
    let fcfs = 0;
    let max = 0;
    for (let seed = 0; seed < 200; seed++) {
      const shift = makeShift(seed);
      rule += result(playRule(shift)).points;
      fcfs += firstCome(shift).points;
      max += shift.reduce((sum, p) => sum + INFO[p.level].points, 0);
    }
    expect(rule).toBeGreaterThan(fcfs * 1.05);
    expect(rule).toBeLessThan(max * 0.95);
  });
});
