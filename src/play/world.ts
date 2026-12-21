/** The town map and everything that moves on it. World units are pixels at zoom 1. */

export type PlaceId = 'er' | 'school' | 'hangar' | 'library' | 'lab';
export interface Point {
  x: number;
  y: number;
}
export interface Building {
  id: PlaceId;
  /** Footprint in tiles; the bottom edge is the front wall. */
  col: number;
  row: number;
  w: number;
  h: number;
}

export const TILE = 40;
export const COLS = 44;
export const ROWS = 30;
export const WORLD_W = COLS * TILE;
export const WORLD_H = ROWS * TILE;
/** First row of water. */
export const SEA_ROW = 26;
export const START: Point = { x: 22 * TILE, y: 19 * TILE };

export const BUILDINGS: Building[] = [
  { id: 'er', col: 4, row: 5, w: 8, h: 4 },
  { id: 'school', col: 18, row: 4, w: 8, h: 4 },
  { id: 'hangar', col: 31, row: 5, w: 10, h: 4 },
  { id: 'library', col: 4, row: 16, w: 8, h: 4 },
  { id: 'lab', col: 32, row: 16, w: 8, h: 4 },
];

/** The old cherry tree in the plaza, in tiles. */
export const BIG_TREE = { col: 21, row: 13, w: 2, h: 2 };

/** Cherry trees and pines, by the tile their trunk stands on. */
export const TREES: [number, number][] = [
  [2, 3], [14, 4], [15, 7], [28, 4], [29, 7], [2, 11], [42, 11], [2, 14], [14, 14], [16, 17],
  [28, 17], [30, 14], [42, 15], [14, 22], [29, 22], [2, 22], [41, 22], [17, 13], [26, 13],
];

/** Other solid tiles: parked ambulance, bonsai. */
export const AMBULANCE = { col: 12, row: 8, w: 3, h: 1 };
export const POTS: [number, number][] = [
  [17, 8], [26, 8], [3, 20], [12, 20], [31, 20], [40, 20],
];

/** Feet of the gate on the path to the sea. */
export const TORII: [number, number][] = [[20, 23], [23, 23]];

/** Stone lanterns, lit at night. */
export const LAMPS: [number, number][] = [
  [13, 12], [31, 12], [19, 19], [24, 19], [14, 19], [30, 19], [16, 23], [28, 23], [28, 8],
];

const solid = new Uint8Array(COLS * ROWS);
const block = (col: number, row: number, w = 1, h = 1) => {
  for (let r = row; r < row + h; r++) for (let c = col; c < col + w; c++) solid[r * COLS + c] = 1;
};
block(0, 0, COLS, 2);
block(0, 0, 1, ROWS);
block(COLS - 1, 0, 1, ROWS);
block(0, SEA_ROW, COLS, ROWS - SEA_ROW);
[...BUILDINGS, BIG_TREE, AMBULANCE].forEach((b) => block(b.col, b.row, b.w, b.h));
[...TREES, ...POTS, ...LAMPS, ...TORII].forEach(([c, r]) => block(c, r));

const solidTile = (c: number, r: number) => c < 0 || r < 0 || c >= COLS || r >= ROWS || solid[r * COLS + c] === 1;

export const isSolid = (x: number, y: number) => solidTile(Math.floor(x / TILE), Math.floor(y / TILE));

/** Half the width and height of the character's feet. */
const FOOT_X = 11;
const FOOT_Y = 6;
const fits = (x: number, y: number) =>
  !isSolid(x - FOOT_X, y - FOOT_Y) && !isSolid(x + FOOT_X, y - FOOT_Y) &&
  !isSolid(x - FOOT_X, y + FOOT_Y) && !isSolid(x + FOOT_X, y + FOOT_Y);

/** Moves one axis at a time, so walking diagonally into a wall slides along it. */
export function moveBy(p: Point, dx: number, dy: number): Point {
  const x = fits(p.x + dx, p.y) ? p.x + dx : p.x;
  const y = fits(x, p.y + dy) ? p.y + dy : p.y;
  // Walking straight into a small obstacle steps around it instead of stopping dead.
  if (x === p.x && y === p.y && (dx === 0) !== (dy === 0)) {
    const step = Math.abs(dx + dy);
    for (let gap = step; gap <= TILE * 1.4; gap += step) {
      for (const s of [1, -1]) {
        const side = dx === 0 ? { x: p.x + s * gap, y: p.y } : { x: p.x, y: p.y + s * gap };
        if (!fits(side.x + dx, side.y + dy)) continue;
        const next = dx === 0 ? { x: p.x + s * step, y: p.y } : { x: p.x, y: p.y + s * step };
        if (fits(next.x, next.y)) return next;
      }
    }
  }
  return { x, y };
}

const centre = (c: number, r: number): Point => ({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE });

/** The spot in front of a building's door. */
export function doorOf(id: PlaceId): Point {
  const b = BUILDINGS.find((x) => x.id === id)!;
  return { x: (b.col + b.w / 2) * TILE, y: (b.row + b.h + 0.5) * TILE };
}

/** The place whose door the point stands at, if any. */
export function placeAt(p: Point): PlaceId | null {
  for (const b of BUILDINGS) {
    const d = doorOf(b.id);
    if (Math.abs(p.x - d.x) < TILE * 1.5 && Math.abs(p.y - d.y) < TILE * 0.6) return b.id;
  }
  return null;
}

/** The place whose building was tapped (roof included), if any. */
export function buildingAt(p: Point): PlaceId | null {
  const col = p.x / TILE;
  const row = p.y / TILE;
  return BUILDINGS.find((b) => col >= b.col && col < b.col + b.w && row >= b.row - 1.5 && row < b.row + b.h)?.id ?? null;
}

const STEPS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
] as const;

/**
 * Shortest walk between two points, as tile centres. When the target cannot be stood on, the walk
 * ends at the reachable tile closest to it. Empty when there is nowhere to go.
 */
export function findPath(from: Point, to: Point): Point[] {
  const size = COLS * ROWS;
  const start = Math.floor(from.y / TILE) * COLS + Math.floor(from.x / TILE);
  const dist = new Float64Array(size).fill(Infinity);
  const prev = new Int32Array(size).fill(-1);
  const done = new Uint8Array(size);
  dist[start] = 0;
  // Dijkstra with a bucket-free scan of the frontier: the map is only 1,320 tiles.
  const open = new Set([start]);
  while (open.size) {
    let cur = -1;
    for (const i of open) if (cur < 0 || dist[i] < dist[cur]) cur = i;
    open.delete(cur);
    done[cur] = 1;
    const c = cur % COLS;
    const r = Math.floor(cur / COLS);
    for (const [dc, dr] of STEPS) {
      if (solidTile(c + dc, r + dr)) continue;
      if (dc && dr && (solidTile(c + dc, r) || solidTile(c, r + dr))) continue; // no corner cutting
      const next = (r + dr) * COLS + c + dc;
      const d = dist[cur] + (dc && dr ? Math.SQRT2 : 1);
      if (!done[next] && d < dist[next]) {
        dist[next] = d;
        prev[next] = cur;
        open.add(next);
      }
    }
  }
  let goal = -1;
  let best = Infinity;
  for (let i = 0; i < size; i++) {
    if (!done[i]) continue;
    const p = centre(i % COLS, Math.floor(i / COLS));
    const gap = Math.hypot(p.x - to.x, p.y - to.y) + dist[i] * 0.01; // ties go to the shorter walk
    if (gap < best) {
      best = gap;
      goal = i;
    }
  }
  const path: Point[] = [];
  for (let i = goal; i >= 0 && i !== start; i = prev[i]) path.unshift(centre(i % COLS, Math.floor(i / COLS)));
  return path;
}
