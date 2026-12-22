/**
 * Where every card is. All lengths are CSS pixels, measured from the centre of the window:
 * x to the right, y down, z towards the viewer. A point at z = 0 shows at its own size.
 */

/** Distance from the viewer to the z = 0 plane. */
export const VIEW_DISTANCE = 1400;
/** Card height divided by width. */
export const CARD_RATIO = 840 / 1280;
/** Portrait width divided by height. */
export const PORTRAIT_RATIO = 1122 / 1322;

export interface Pose {
  x: number;
  y: number;
  z: number;
  /** Card width. */
  w: number;
  rx: number;
  ry: number;
  rz: number;
  /** Curvature (1 / radius); positive bulges towards the viewer. */
  bend: number;
  alpha: number;
}

export interface Size {
  w: number;
  h: number;
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
/** Moves `from` towards `to` at the same speed whatever the frame rate. */
export const damp = (from: number, to: number, rate: number, dt: number) => to + (from - to) * Math.exp(-rate * dt);

export const isNarrow = (v: Size) => v.w < 820;

/** Scroll distance between two neighbouring stops (hero, project 1, project 2…). */
export const stepOf = (v: Size) => Math.round(v.h * 0.72);

/** Where a scroll position is: 0 to 1 from hero to gallery, then which project is in the middle. */
export function placeOf(stops: number, count: number) {
  return { gallery: clamp(stops), index: clamp(stops - 1, 0, count - 1) };
}

export function portraitBox(v: Size) {
  const h = isNarrow(v) ? Math.min(v.h - 130, v.w * 1.47) : Math.min(v.h * 0.83, v.w * 0.73);
  return { w: h * PORTRAIT_RATIO, h, top: v.h - h };
}

/** Where the mouse is, from -1 to 1 each way, smoothed. The whole ring leans and slides with it. */
export interface Sway {
  x: number;
  y: number;
}
const STILL: Sway = { x: 0, y: 0 };
/** How far the ring slides with the mouse, and how much more its front does than its back. */
export const SLIDE = { x: 12, y: 6, depth: 0.035 };

export function ring(v: Size, sway = STILL) {
  const narrow = isNarrow(v);
  const rx = narrow ? Math.max(v.w * 0.5, 170) : Math.min(v.w * 0.35, v.h * 0.78);
  return {
    rx,
    rz: rx * 0.62,
    // On a phone the front cards stop just above the words at the bottom.
    cy: narrow ? Math.min(v.h * 0.23, v.h / 2 - 215) - v.h * 0.1 : v.h * 0.078,
    /** The front of the ring hangs lower than the back. */
    drop: v.h * ((narrow ? 0.1 : 0.125) + sway.y * 0.016),
    /** The whole ring leans: right side lower than the left, away from the headline. */
    lean: rx * (0.1 + sway.x * 0.045),
  };
}

/**
 * How clearly a card at this angle carries its name tag, 0 to 1: the front few on a wide window,
 * only the front one on a phone, so the tags never touch.
 */
export function tagAlpha(v: Size, angle: number) {
  const c = Math.cos(angle);
  return isNarrow(v) ? smooth((c - 0.925) / 0.035) : smooth((c - 0.56) / 0.18);
}

/**
 * How far round the ring a movement of the mouse carries the cards, in radians. Sideways, the front
 * cards go the way the mouse goes; up and down does the same for the cards at the sides.
 */
export function carry(v: Size, dx: number, dy: number, x: number) {
  const side = clamp((x / v.w) * 2 - 1, -1, 1);
  return ((dx - dy * side) / v.w) * 0.55;
}

/** A point on the ring; angle 0 is the front, a quarter turn is the right-hand side. */
export function ringPoint(v: Size, angle: number, sway = STILL) {
  const r = ring(v, sway);
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const z = r.rz * c;
  return { x: r.rx * s + sway.x * (SLIDE.x + z * SLIDE.depth), y: r.cy + r.drop * c + r.lean * s + sway.y * (SLIDE.y + z * SLIDE.depth * 0.4), z };
}

export function orbitPose(v: Size, angle: number, sway = STILL): Pose {
  const p = ringPoint(v, angle, sway);
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const w = isNarrow(v) ? clamp(v.w * 0.31, 104, 210) : clamp(v.w * 0.155, 150, 290);
  return { ...p, w, rx: 0.05 * c - sway.y * 0.09, ry: 0.95 * s + sway.x * 0.12, rz: (0.07 + sway.x * 0.03) * s - 0.05 * Math.cos(angle * 3), bend: (0.55 * c + 0.15) / w, alpha: 1 };
}

export function galleryWidth(v: Size) {
  return isNarrow(v) ? Math.min(v.w * 0.8, (v.h * 0.42) / CARD_RATIO) : Math.min(v.w * 0.47, (v.h * 0.6) / CARD_RATIO);
}

/** `offset` is how many places the card is from the middle one. */
export function galleryPose(v: Size, offset: number): Pose {
  const W = galleryWidth(v);
  const near = clamp(Math.abs(offset));
  const side = clamp(offset, -1.6, 1.6);
  return {
    x: offset * W * (isNarrow(v) ? 0.96 : 0.99),
    y: -v.h * 0.06 + near * v.h * 0.02,
    z: -near * 60,
    w: W * lerp(1, 0.8, smooth(near)),
    rx: 0,
    ry: -0.36 * side,
    rz: 0.02 * side,
    bend: (0.22 * near) / W,
    alpha: clamp(3.2 - Math.abs(offset)),
  };
}

/** The opened project: large and flat, on the left (or on top on a phone). */
export function detailPose(v: Size): Pose {
  const base = { z: 0, rx: 0, ry: 0, rz: 0, bend: 0, alpha: 1 };
  if (isNarrow(v)) {
    const w = Math.min(v.w - 32, (v.h * 0.32) / CARD_RATIO);
    return { ...base, x: 0, y: -v.h / 2 + 72 + (w * CARD_RATIO) / 2, w };
  }
  const w = Math.min(v.w * 0.47, (v.h * 0.72) / CARD_RATIO);
  return { ...base, x: -v.w / 2 + v.w * 0.035 + w / 2, y: 0, w };
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const out = {} as Pose;
  for (const k of Object.keys(a) as (keyof Pose)[]) out[k] = lerp(a[k], b[k], t);
  return out;
}

/** Column-major 3×3 matrix: around x, then y, then z. */
export function rotation(p: Pose): Float32Array {
  const [sx, cx, sy, cy, sz, cz] = [Math.sin(p.rx), Math.cos(p.rx), Math.sin(p.ry), Math.cos(p.ry), Math.sin(p.rz), Math.cos(p.rz)];
  return new Float32Array([
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
  ]);
}

/** Window position (from the top left) of a point of the card; u and v go from 0 to 1. */
export function project(v: Size, p: Pose, u: number, t: number, m = rotation(p)) {
  const h = p.w * CARD_RATIO;
  const a = (u - 0.5) * p.w * p.bend;
  const flat = Math.abs(p.bend) < 1e-6;
  const lx = flat ? (u - 0.5) * p.w : Math.sin(a) / p.bend;
  const lz = flat ? 0 : (Math.cos(a) - 1) / p.bend;
  const ly = (t - 0.5) * h;
  const x = m[0] * lx + m[3] * ly + m[6] * lz + p.x;
  const y = m[1] * lx + m[4] * ly + m[7] * lz + p.y;
  const z = m[2] * lx + m[5] * ly + m[8] * lz + p.z;
  const s = VIEW_DISTANCE / (VIEW_DISTANCE - z);
  return { x: v.w / 2 + x * s, y: v.h / 2 + y * s };
}

/** Is a window position on the card? */
export function hits(v: Size, p: Pose, px: number, py: number): boolean {
  const m = rotation(p);
  const outline = [[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [1, 0], [1, 1], [0.75, 1], [0.5, 1], [0.25, 1], [0, 1]].map(([u, t]) => project(v, p, u, t, m));
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i];
    const b = outline[j];
    if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
