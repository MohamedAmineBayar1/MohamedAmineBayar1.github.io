import { C, circle, ink, line, tone, type Ctx } from './ink';

export type Facing = 'down' | 'up' | 'left' | 'right';

const HAIR = '#1b2145';
const BRAID = '#2458f2';
const SKIN = '#edb58c';

/** Curly hair: a cluster of circles outlined as one shape. */
function curls(ctx: Ctx, puffs: number[][]) {
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, null, 5);
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, HAIR, 0);
}

function braid(ctx: Ctx, x: number, y: number, len: number, lean: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean, y + len / 2, x + lean, y + len);
  ctx.strokeStyle = BRAID;
  ctx.lineWidth = 3.6;
  ctx.stroke();
  circle(ctx, x + lean, y + len - 4, 2.3, '#e8ebf2', 1);
}

/** Amine: blue braids, aviator glasses, lime turtleneck. The origin is between the feet. */
export function drawHero(ctx: Ctx, facing: Facing, walk: number, moving: boolean) {
  const swing = moving ? Math.sin(walk) : 0;
  const bob = moving ? Math.abs(Math.cos(walk)) * -3 : 0;
  ctx.fillStyle = tone(ctx);
  ctx.beginPath();
  ctx.ellipse(4, 1, 21, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  if (facing === 'left') ctx.scale(-1, 1);
  const side = facing === 'left' || facing === 'right';

  // Legs and trainers
  for (const s of [-1, 1]) {
    const lift = side ? 0 : Math.max(0, swing * s) * 5;
    const dx = side ? swing * s * 8 : s * 6;
    line(ctx, [side ? 0 : s * 6, -20, dx, -5 - lift], 11);
    line(ctx, [side ? 0 : s * 6, -20, dx, -5 - lift], 6.5, '#33406b');
    ctx.beginPath();
    ctx.ellipse(dx + (side ? 3 : 0), -2 - lift, side ? 8 : 6.5, 4.5, 0, 0, Math.PI * 2);
    ink(ctx, '#fff', 2.4);
  }
  ctx.translate(0, bob);

  const back = [[-17, -58, 10], [17, -58, 10], [-19, -47, 8], [19, -47, 8], [0, -68, 16], [-11, -66, 12], [11, -66, 12]];
  if (!side && facing === 'down') curls(ctx, back);
  if (side) curls(ctx, [[-8, -62, 15], [-13, -50, 11], [-12, -42, 8], [2, -69, 13]]);

  // Jumper
  ctx.beginPath();
  ctx.moveTo(-9, -40);
  ctx.quadraticCurveTo(-15, -38, -14, -18);
  ctx.lineTo(14, -18);
  ctx.quadraticCurveTo(15, -38, 9, -40);
  ctx.closePath();
  ink(ctx, C.lime, 2.8);
  for (const x of [-6, 0, 6]) line(ctx, [x, -33, x, -21], 1.4, '#93c51f');
  for (const s of side ? [0] : [-1, 1]) {
    const hand = side ? -swing * 8 : s * 16;
    const y = -22 + (side ? 0 : swing * s * 3);
    line(ctx, [s * 12, -35, hand, y], 10);
    line(ctx, [s * 12, -35, hand, y], 5.5, C.lime);
    circle(ctx, hand, y + 2, 3.4, SKIN, 2);
  }

  if (facing === 'up') {
    curls(ctx, [...back, [0, -54, 17], [-10, -46, 9], [10, -46, 9]]);
    for (const [x, lean] of [[-14, -3], [-7, -1], [0, 0], [7, 1], [14, 3]]) braid(ctx, x, -70, 29, lean);
  } else {
    const fx = side ? 5 : 0;
    ctx.beginPath();
    ctx.ellipse(fx, -54, side ? 12 : 13, 14, 0, 0, Math.PI * 2);
    ink(ctx, SKIN, 2.6);
    // Fringe
    ctx.beginPath();
    ctx.moveTo(fx - 13, -55);
    ctx.quadraticCurveTo(fx - 12, -70, fx + 1, -70);
    ctx.quadraticCurveTo(fx + 13, -70, fx + 13, -57);
    ctx.quadraticCurveTo(fx + 6, -66, fx, -65);
    ctx.quadraticCurveTo(fx - 8, -64, fx - 13, -55);
    ink(ctx, HAIR, 1.5);
    // Glasses
    const eyes = side ? [fx + 6] : [-5.5, 5.5];
    for (const x of eyes) {
      circle(ctx, x, -54, 1.9, C.ink, 0);
      circle(ctx, x, -53.5, 4.8, 'rgba(255,255,255,.28)', 1.6);
    }
    line(ctx, side ? [fx - 9, -56, fx + 1, -55] : [-1, -55, 1, -55], 1.6);
    // Smile
    ctx.beginPath();
    ctx.arc(side ? fx + 6 : 0, -47.5, side ? 3 : 4.2, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ink(ctx, '#fff', 1.5);
    if (side) for (const x of [-15, -9, -3]) braid(ctx, x + 4, -72, 31, -5);
    else for (const [x, lean] of [[-9, -8], [-13, -8], [9, 8], [13, 8]]) braid(ctx, x, -73, 32, lean);
  }
  ctx.restore();
}
