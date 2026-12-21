import { C, circle, ink, line, poly, rect, tone, type Ctx } from './ink';

/** Orange tree; the origin is the foot of the trunk. */
export function drawTree(ctx: Ctx, t: number, seed: number) {
  ctx.fillStyle = tone(ctx);
  ctx.beginPath();
  ctx.ellipse(10, 0, 32, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, -5, -26, 10, 28, '#9a5b32', 3);
  ctx.save();
  ctx.translate(0, -26);
  ctx.rotate(Math.sin(t * 0.9 + seed) * 0.02);
  const puffs = [[-20, -14, 18], [20, -14, 18], [0, -36, 22], [0, -14, 22]];
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, null, 6);
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, C.leaf, 0);
  for (const [x, y, r] of puffs) circle(ctx, x - 4, y - 5, r * 0.62, '#5fae49', 0);
  for (const [x, y] of [[-20, -10], [6, -8], [20, -20], [-6, -34], [10, -44]]) circle(ctx, x, y, 5.5, C.orange, 2);
  ctx.restore();
}

/** Street lamp; the origin is its foot. The light itself is added at night. */
export function drawLamp(ctx: Ctx) {
  rect(ctx, -9, -7, 18, 8, C.blue, 2, 2.5);
  rect(ctx, -3, -58, 6, 52, C.blue, 1, 2.5);
  poly(ctx, [-9, -62, -12, -82, 12, -82, 9, -62], '#ffeeb0', 3);
  line(ctx, [0, -82, 0, -62], 2);
  poly(ctx, [-15, -82, 0, -96, 15, -82], C.blue, 3);
  rect(ctx, -11, -63, 22, 6, C.blue, 1, 2.5);
}

/** Clay pot with a plant; the origin is its foot. */
export function drawPot(ctx: Ctx, seed: number) {
  for (const a of [-0.7, 0, 0.7]) {
    ctx.beginPath();
    ctx.ellipse(Math.sin(a) * 13, -34 - Math.cos(a) * 6, 6, 14, a, 0, Math.PI * 2);
    ink(ctx, C.leaf, 2.5);
  }
  poly(ctx, [-13, -26, 13, -26, 9, 0, -9, 0], seed % 2 ? C.clay : C.blue);
  rect(ctx, -15, -31, 30, 7, seed % 2 ? '#f08a5d' : '#4d86ff', 2);
}

/** The ceramic jar in the plaza; the origin is the centre of its foot. */
export function drawJar(ctx: Ctx, t: number) {
  ctx.save();
  ctx.translate(0, -96);
  drawTree(ctx, t, 3);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-26, -100);
  ctx.bezierCurveTo(-62, -80, -52, -20, -24, 0);
  ctx.lineTo(24, 0);
  ctx.bezierCurveTo(52, -20, 62, -80, 26, -100);
  ctx.closePath();
  ink(ctx, C.wall, 4);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = C.blue;
  ctx.fillRect(-60, -78, 120, 7);
  ctx.fillRect(-60, -34, 120, 7);
  for (let x = -54; x < 60; x += 18) poly(ctx, [x, -53, x + 9, -67, x + 18, -53, x + 9, -39], x % 36 ? C.yellow : C.clay, 2);
  ctx.fillStyle = tone(ctx);
  ctx.fillRect(22, -110, 40, 112);
  ctx.restore();
  rect(ctx, -32, -108, 64, 13, C.blue, 4, 4);
}

/** Ambulance facing right; the origin is its bottom left. */
export function drawAmbulance(ctx: Ctx, t: number, still: boolean) {
  poly(ctx, [2, -66, 78, -66, 80, -52, 98, -48, 112, -28, 114, -8, 2, -8], C.wall, 3.5);
  ctx.fillStyle = C.red;
  ctx.fillRect(4, -26, 108, 7);
  poly(ctx, [84, -47, 96, -44, 106, -29, 84, -29], C.glass, 2.5);
  rect(ctx, 30, -57, 9, 26, C.red, 0, 0);
  rect(ctx, 21.5, -48.5, 26, 9, C.red, 0, 0);
  const on = still || Math.sin(t * 7) > 0;
  rect(ctx, 56, -75, 18, 9, on ? C.red : C.blue, 3, 2.5);
  for (const x of [26, 90]) {
    circle(ctx, x, -7, 11, C.ink, 3);
    circle(ctx, x, -7, 4.5, '#cfd3dc', 0);
  }
}

/** A sitting street cat; the origin is between its paws. */
export function drawCat(ctx: Ctx, t: number, coat: string) {
  ctx.beginPath();
  ctx.moveTo(10, -3);
  ctx.quadraticCurveTo(26, -4, 22 + Math.sin(t * 2) * 4, -18);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = coat;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -10, 11, 12, 0, 0, Math.PI * 2);
  ink(ctx, coat, 2.5);
  poly(ctx, [-10, -24, -9, -37, -2, -31, 2, -31, 9, -37, 10, -24, 5, -18, -5, -18], coat, 2.5);
  const blink = Math.sin(t * 0.8) > 0.985;
  for (const x of [-4, 4]) blink ? line(ctx, [x - 2, -26, x + 2, -26], 1.6) : circle(ctx, x, -26, 1.7, C.ink, 0);
}

/** A hidden orange; it bobs so a sharp eye can spot it. */
export function drawOrange(ctx: Ctx, t: number, seed: number) {
  ctx.fillStyle = tone(ctx);
  ctx.beginPath();
  ctx.ellipse(2, 0, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const y = -13 - Math.abs(Math.sin(t * 2.4 + seed)) * 6;
  circle(ctx, 0, y, 10, C.orange, 3);
  circle(ctx, -3, y - 3, 2.6, '#ffd9a8', 0);
  ctx.beginPath();
  ctx.ellipse(5, y - 12, 6, 3, -0.5, 0, Math.PI * 2);
  ink(ctx, C.leaf, 2);
}

/** Hearts rising from a petted cat; `age` runs from 0 to 1. */
export function drawHearts(ctx: Ctx, age: number) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - age) * 2.5);
  for (const [i, x] of [-13, 2, 15].entries()) {
    const s = 0.8 + i * 0.12;
    ctx.save();
    ctx.translate(x + Math.sin(age * 9 + i * 2) * 4, -44 - age * (40 + i * 12) - i * 5);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-13, -3, -7, -12, 0, -5);
    ctx.bezierCurveTo(7, -12, 13, -3, 0, 7);
    ink(ctx, C.red, 2.4);
    ctx.restore();
  }
  ctx.restore();
}

/** A fishing boat; the origin is on the waterline. */
export function drawBoat(ctx: Ctx, t: number, hull: string) {
  ctx.save();
  ctx.translate(0, Math.sin(t * 1.3) * 3);
  ctx.rotate(Math.sin(t * 0.9) * 0.04);
  line(ctx, [0, -8, 0, -74], 5);
  poly(ctx, [5, -70, 5, -20, 42, -20], C.wall);
  poly(ctx, [-5, -60, -5, -20, -28, -20], C.yellow);
  poly(ctx, [-50, -16, 52, -16, 36, 8, -36, 8], hull, 3.5);
  line(ctx, [-46, -9, 47, -9], 3, '#fff');
  ctx.restore();
}

/** Bouncing marker over a door not visited yet, or a star once it is. */
export function drawMarker(ctx: Ctx, t: number, visited: boolean) {
  ctx.save();
  if (visited) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 16;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ink(ctx, C.lime);
  } else {
    ctx.translate(0, Math.sin(t * 4) * 5);
    poly(ctx, [-8, -20, 8, -20, 8, -4, 18, -4, 0, 16, -18, -4, -8, -4], C.yellow, 3.5);
  }
  ctx.restore();
}
