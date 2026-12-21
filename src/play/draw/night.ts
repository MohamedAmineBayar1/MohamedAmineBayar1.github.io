import { BIG_TREE, BUILDINGS, LAMPS, SEA_ROW, TILE, TREES, WORLD_W, type Point } from '../world';
import { drawSign } from './buildings';
import { isPine } from './props';
import { scatter, type Ctx } from './ink';

type Glow = 'warm' | 'lime' | 'pink';
const RGB: Record<Glow, string> = { warm: '255,176,72', lime: '170,255,80', pink: '255,120,170' };
const sprites = new Map<Glow, HTMLCanvasElement>();

function sprite(kind: Glow) {
  const ready = sprites.get(kind);
  if (ready) return ready;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, `rgba(${RGB[kind]},1)`);
  fade.addColorStop(0.25, `rgba(${RGB[kind]},.5)`);
  fade.addColorStop(0.6, `rgba(${RGB[kind]},.13)`);
  fade.addColorStop(1, `rgba(${RGB[kind]},0)`);
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  sprites.set(kind, c);
  return c;
}

/** Lights per building: [x from the left wall, height, radius, strength, colour]. */
const LIGHTS: Record<string, [number, number, number, number, Glow?][]> = {
  er: [[38, 57, 46, 0.75], [88, 57, 46, 0.75], [232, 57, 46, 0.75], [282, 57, 46, 0.75], [160, 40, 90, 0.5]],
  school: [[38, 57, 46, 0.75], [86, 57, 46, 0.75], [234, 57, 46, 0.75], [282, 57, 46, 0.75], [160, 173, 50, 0.75], [160, 40, 90, 0.4]],
  hangar: [[200, 60, 170, 0.65], [66, 93, 60, 0.9], [334, 93, 60, 0.9]],
  library: [[160, 45, 120, 0.65], [40, 60, 80, 0.45], [280, 60, 80, 0.45], [112, 192, 36, 0.7], [160, 192, 36, 0.7], [208, 192, 36, 0.7], [140, 251, 32, 0.7], [180, 251, 32, 0.7]],
  lab: [[60, 57, 64, 0.75], [260, 57, 64, 0.75], [86, 210, 80, 0.6, 'pink'], [160, 40, 90, 0.4]],
};

/** Darkens the finished scene, then adds every light. `n` runs from 0 (day) to 1 (night). */
export function drawNight(ctx: Ctx, n: number, t: number, view: { x: number; y: number; w: number; h: number }, hero: Point) {
  const mix = (night: number) => Math.round(255 + (night - 255) * n);
  // Lighter around the character, as if carrying a lantern.
  const dark = ctx.createRadialGradient(hero.x, hero.y - 40, 20, hero.x, hero.y - 40, 170);
  dark.addColorStop(0, `rgb(${mix(236)},${mix(222)},${mix(214)})`);
  dark.addColorStop(0.35, `rgb(${mix(180)},${mix(172)},${mix(196)})`);
  dark.addColorStop(1, `rgb(${mix(74)},${mix(88)},${mix(168)})`);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = dark;
  ctx.fillRect(view.x, view.y, view.w, view.h);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x: number, y: number, r: number, strength: number, kind: Glow = 'warm') => {
    if (x + r < view.x || x - r > view.x + view.w || y + r < view.y || y - r > view.y + view.h) return;
    ctx.globalAlpha = strength * n;
    ctx.drawImage(sprite(kind), x - r, y - r, r * 2, r * 2);
  };
  for (const b of BUILDINGS) for (const [x, up, r, s, kind] of LIGHTS[b.id]) glow(b.col * TILE + x, (b.row + b.h) * TILE - up, r, s, kind);
  for (const [c, r] of LAMPS) {
    glow((c + 0.5) * TILE, (r + 0.85) * TILE - 56, 40, 0.95);
    glow((c + 0.5) * TILE, (r + 0.85) * TILE - 24, 150, 0.45);
  }
  // Blossom keeps its pink after dark
  glow((BIG_TREE.col + 1) * TILE, (BIG_TREE.row + 2) * TILE - 115, 170, 0.75, 'pink');
  TREES.forEach(([c, r], i) => {
    if (!isPine(i)) glow((c + 0.5) * TILE, (r + 0.8) * TILE - 50, 72, 0.62, 'pink');
  });
  // Fireflies
  for (let i = 0; i < 46; i++) {
    const x = scatter(i + 11) * WORLD_W + Math.sin(t * 0.5 + i * 2) * 30;
    const y = scatter(i + 23) * (SEA_ROW - 4) * TILE + Math.cos(t * 0.4 + i) * 22;
    glow(x, y, 11, 0.5 + Math.sin(t * 2 + i * 1.7) * 0.4, 'lime');
  }
  // Signs light up
  ctx.globalCompositeOperation = 'source-over';
  for (const b of BUILDINGS) {
    ctx.save();
    ctx.globalAlpha = 0.9 * n;
    ctx.translate(b.col * TILE, (b.row + b.h) * TILE);
    drawSign(ctx, b);
    ctx.restore();
  }
  // Moonlight on the water
  ctx.globalAlpha = 0.6 * n;
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < 11; i++) {
    const w = 64 - i * 3 + Math.sin(t * 1.6 + i * 1.9) * 16;
    ctx.beginPath();
    ctx.ellipse(28 * TILE + Math.sin(t + i) * 5, (SEA_ROW + 0.5) * TILE + i * 13, Math.max(8, w / 2), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
