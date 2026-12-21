import { describe, expect, it } from 'vitest';
import { EXPERIENCES, PLACES } from './places';
import { BUILDINGS } from './world';

describe('places', () => {
  it('has one place per building', () => {
    expect(PLACES.map((p) => p.id).sort()).toEqual(BUILDINGS.map((b) => b.id).sort());
  });
  it('links every project to its GitHub repo and shows results', () => {
    const projects = PLACES.flatMap((p) => p.project ?? []);
    expect(projects).toHaveLength(4);
    for (const p of projects) {
      expect(p.links?.some((l) => l.href.startsWith('https://github.com/'))).toBe(true);
      expect(p.metrics.length).toBeGreaterThan(0);
    }
  });
  it('lists the same internships as the CV', () => {
    expect(EXPERIENCES.map((e) => e.company)).toEqual(['ESPRIT', 'ESPRIT', 'WeDo Consult']);
  });
});
