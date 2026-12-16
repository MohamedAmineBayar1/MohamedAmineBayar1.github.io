import { describe, expect, it } from 'vitest';
import { pagesForView, progressToView, scrollTopForView, viewCount, viewForPage } from './flip';

describe('flip math', () => {
  it('maps spread and single views', () => {
    expect(pagesForView(0, 10, true)).toEqual([null, 0]);
    expect(pagesForView(1, 10, true)).toEqual([1, 2]);
    expect(pagesForView(5, 10, true)).toEqual([9, null]);
    expect(viewCount(10, true)).toBe(6);
    expect(viewCount(10, false)).toBe(10);
  });
  it('round trips each page in both modes', () => {
    for (const spread of [true, false]) for (let page = 0; page < 10; page++) expect(pagesForView(viewForPage(page, spread), 10, spread)).toContain(page);
  });
  it('maps scroll progress and view to scroll top', () => {
    expect(progressToView(0, 6)).toEqual({ view: 0, turn: 0 });
    expect(progressToView(0.5, 5)).toEqual({ view: 2, turn: 0 });
    expect(progressToView(1, 6)).toEqual({ view: 5, turn: 0 });
    expect(progressToView(0.1, 6).turn).toBeCloseTo(0.5);
    expect(progressToView(1.7, 6)).toEqual({ view: 5, turn: 0 });
    expect(progressToView(-0.3, 6)).toEqual({ view: 0, turn: 0 });
    expect(scrollTopForView(3, 6, 1000)).toBe(600);
    expect(scrollTopForView(0, 1, 1000)).toBe(0);
  });
});
