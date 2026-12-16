import { describe, expect, it } from 'vitest';
import { hashSeed, wobblyRectPath } from './wobble';

describe('wobbly rectangle', () => {
  it('is deterministic and seed sensitive', () => {
    expect(wobblyRectPath(100, 80, 1)).toBe(wobblyRectPath(100, 80, 1));
    expect(wobblyRectPath(100, 80, 1)).not.toBe(wobblyRectPath(100, 80, 2));
  });
  it('creates a closed path whose points stay near its border', () => {
    const amplitude = 1.5;
    const path = wobblyRectPath(100, 80, 1, amplitude);
    expect(path.startsWith('M')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    const points = path.match(/-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?/g) ?? [];
    expect(points.length).toBeGreaterThan(0);
    for (const pair of points) {
      const [x, y] = pair.split(/\s+/).map(Number);
      expect(Math.min(Math.abs(x), Math.abs(x - 100), Math.abs(y), Math.abs(y - 80))).toBeLessThanOrEqual(amplitude);
    }
  });
  it('hashes different strings differently', () => expect(hashSeed('a')).not.toBe(hashSeed('b')));
});
