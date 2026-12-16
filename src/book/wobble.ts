export function hashSeed(s: string): number {
  let hash = 2166136261;
  for (let i = 0; i < s.length; i++) { hash ^= s.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
export function wobblyRectPath(w: number, h: number, seed: number, amplitude = 1.5, step = 24): string {
  const random = mulberry32(seed);
  const points: [number, number][] = [];
  const edges: [number, number, number, number][] = [[0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]];
  for (const [x1, y1, x2, y2] of edges) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const count = Math.max(1, Math.ceil(length / Math.max(1, step)));
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const offset = (random() * 2 - 1) * amplitude;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      points.push([x + (y1 === y2 ? 0 : offset), y + (y1 === y2 ? offset : 0)]);
    }
  }
  return `${points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')} Z`;
}
