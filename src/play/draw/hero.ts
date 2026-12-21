import { C, circle, ink, line, tone, type Ctx } from './ink';

export type Facing = 'down' | 'up' | 'left' | 'right';

const HAIR = '#261b1c';
const SHINE = '#6b4d44';
const SKIN = '#edb58c';

/** Curly hair: a cluster of circles outlined as one shape. */
function curls(ctx: Ctx, puffs: number[][]) {
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, null, 5);
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, HAIR, 0);
}

/** Light catching the curls: small hooks spread over the hair. */
function shine(ctx: Ctx, spots: number[][]) {
  ctx.strokeStyle = SHINE;
  ctx.lineWidth = 1.7;
  for (const [x, y, r, turn] of spots) {
    ctx.beginPath();
    ctx.arc(x, y, r, turn, turn + Math.PI * 1.15);
    ctx.stroke();
  }
}

/** Amine: long dark curls, aviator glasses, lime turtleneck. The origin is between the feet. */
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

  const back = [
    [-16, -59, 9], [16, -59, 9], [-20, -51, 7.5], [20, -51, 7.5], [-19, -42, 7], [19, -42, 7], [-14, -37, 5.5], [14, -37, 5.5],
    [0, -69, 13], [-10, -67, 11], [10, -67, 11],
  ];
  if (!side && facing === 'down') {
    curls(ctx, back);
    shine(ctx, [[-20, -52, 3.5, 2.4], [20, -52, 3.5, -0.6], [-18, -42, 3.2, 1.6], [18, -42, 3.2, 0.2], [-16, -62, 3.6, 2.8], [16, -62, 3.6, -1]]);
  }
  if (side) curls(ctx, [[-7, -63, 14], [-14, -55, 9], [-15, -45, 8], [-10, -38, 6.5], [-8, -48, 9], [2, -69, 12]]);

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
    curls(ctx, [...back, [0, -54, 16], [-10, -46, 9], [10, -46, 9], [0, -40, 8]]);
    shine(ctx, [
      [-14, -60, 4, 2.6], [-4, -68, 4, 3], [8, -65, 4, 3.6], [15, -56, 4, 5], [-8, -52, 4, 2.4], [3, -56, 4, 3],
      [11, -46, 4, 5], [-15, -45, 3.6, 2], [-3, -43, 4, 2.6], [18, -42, 3, 5],
    ]);
  } else {
    const fx = side ? 5 : 0;
    ctx.beginPath();
    ctx.ellipse(fx, -54, side ? 12 : 14.5, 14.5, 0, 0, Math.PI * 2);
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
    // Light beard along the jaw
    ctx.beginPath();
    ctx.arc(side ? fx + 3 : 0, -53, 11.5, side ? 0.5 : 0.75, side ? 1.9 : Math.PI - 0.75);
    ctx.strokeStyle = 'rgba(38,27,28,.38)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Smile
    ctx.beginPath();
    ctx.arc(side ? fx + 6 : 0, -47.5, side ? 3 : 4.2, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ink(ctx, '#fff', 1.5);
    // Curls falling in front of the shoulders and over the forehead
    if (side) shine(ctx, [[-9, -65, 4, 2.6], [-15, -55, 4, 2.2], [-6, -52, 4, 2.8], [-14, -45, 3.6, 1.8], [-8, -40, 3.2, 1.6], [1, -73, 4, 3.2]]);
    else {
      curls(ctx, [[-16, -62, 3.6], [16, -62, 3.6], [-17, -55, 3], [17, -55, 3]]);
      shine(ctx, [[-9, -70, 4, 2.8], [2, -74, 4, 3.3], [11, -68, 4, 3.9]]);
    }
  }
  ctx.restore();
}
