import { TILE, type Building } from '../world';
import { C, circle, ink, line, poly, rect, text, tone, type Ctx } from './ink';

/** Studded blue door in a horseshoe arch, as on old Tunisian houses. Origin: bottom centre. */
function door(ctx: Ctx, color = C.blue) {
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(-32, -52);
  ctx.arc(0, -52, 32, Math.PI, 0);
  ctx.lineTo(32, 0);
  ctx.closePath();
  ink(ctx, C.yellow, 3.5);
  ctx.beginPath();
  ctx.moveTo(-23, 0);
  ctx.lineTo(-23, -52);
  ctx.arc(0, -52, 23, Math.PI, 0);
  ctx.lineTo(23, 0);
  ctx.closePath();
  ink(ctx, color, 3);
  line(ctx, [0, -75, 0, 0], 2.5);
  for (const x of [-15, -8, 8, 15]) for (const y of [-52, -38, -24, -10]) circle(ctx, x, y, 1.7, C.ink, 0);
  circle(ctx, -4, -31, 2.6, C.yellow, 1.5);
  circle(ctx, 4, -31, 2.6, C.yellow, 1.5);
}

function windowAt(ctx: Ctx, x: number, y: number, w = 40, h = 44) {
  rect(ctx, x - w / 2, y - h, w, h, C.glass, 3);
  line(ctx, [x - w / 2 + 6, y - 12, x + w / 2 - 12, y - h + 8], 3, '#fff');
  line(ctx, [x, y - h, x, y], 2.5, C.blue);
  rect(ctx, x - w / 2 - 4, y - 1, w + 8, 7, C.blue, 2, 2.5);
}

/** Flat roof seen from above, over a front wall. */
function block(ctx: Ctx, W: number, wall: number, roof: number, wallColor: string, roofColor: string) {
  rect(ctx, 0, -wall - roof, W, roof + 12, roofColor, 4, 4);
  rect(ctx, 12, -wall - roof + 11, W - 24, roof - 8, tone(ctx), 2, 2);
  rect(ctx, 0, -wall, W, wall, wallColor, 0, 4);
  rect(ctx, -5, -wall - 6, W + 10, 13, C.wall, 3, 3.5);
  ctx.fillStyle = tone(ctx);
  ctx.fillRect(2, -wall + 9, W - 4, 9);
}

function sign(ctx: Ctx, x: number, y: number, label: string, fill: string, color: string, w: number) {
  rect(ctx, x - w / 2 + 4, y - 14, w, 34, C.ink, 5, 0);
  rect(ctx, x - w / 2, y - 18, w, 34, fill, 5, 3.5);
  text(ctx, label, x, y, 25, color);
}

function er(ctx: Ctx, W: number, t: number) {
  block(ctx, W, 130, 74, C.wall, '#c9d3e6');
  // Helipad-style cross on the roof
  circle(ctx, 70, -166, 25, '#fff');
  rect(ctx, 64, -183, 12, 34, C.red, 0, 0);
  rect(ctx, 53, -172, 34, 12, C.red, 0, 0);
  circle(ctx, W - 50, -158, 13, Math.sin(t * 5) > 0 ? C.red : '#ff9d94', 3);
  rect(ctx, W - 66, -152, 32, 11, '#8b93a5', 2);
  for (const x of [48, 104, W - 104, W - 48]) windowAt(ctx, x, -36);
  for (let i = 0; i < 6; i++) poly(ctx, [W / 2 - 54 + i * 18, -92, W / 2 - 36 + i * 18, -92, W / 2 - 40 + i * 20, -72, W / 2 - 60 + i * 20, -72], i % 2 ? '#fff' : C.red, 2.5);
  ctx.save();
  ctx.translate(W / 2, 0);
  ctx.scale(0.84, 0.84);
  door(ctx);
  ctx.restore();
}

function school(ctx: Ctx, W: number, t: number) {
  block(ctx, W, 124, 66, C.wall, '#f2b98f');
  for (const x of [46, 102, W - 102, W - 46]) {
    ctx.beginPath();
    ctx.moveTo(x - 20, -30);
    ctx.lineTo(x - 20, -70);
    ctx.arc(x, -70, 20, Math.PI, 0);
    ctx.lineTo(x + 20, -30);
    ctx.closePath();
    ink(ctx, C.glass, 3);
    line(ctx, [x, -90, x, -30], 2.5, C.blue);
    line(ctx, [x - 20, -62, x + 20, -62], 2.5, C.blue);
  }
  ctx.fillStyle = C.blue;
  ctx.fillRect(2, -16, W - 4, 14);
  // Clock tower
  rect(ctx, W / 2 - 46, -238, 92, 238, C.wall, 0, 4);
  poly(ctx, [W / 2 - 56, -236, W / 2, -286, W / 2 + 56, -236], C.clay, 4);
  circle(ctx, W / 2, -204, 23, '#fff', 3.5);
  line(ctx, [W / 2, -204, W / 2 + Math.sin(t / 10) * 15, -204 - Math.cos(t / 10) * 15], 3);
  line(ctx, [W / 2, -204, W / 2 + 9, -200], 3.5, C.red);
  // Flag
  line(ctx, [W - 40, -124, W - 40, -238], 4);
  ctx.beginPath();
  ctx.moveTo(W - 38, -236);
  const wave = Math.sin(t * 3) * 4;
  ctx.quadraticCurveTo(W - 16, -244 + wave, W + 14, -234);
  ctx.lineTo(W + 14, -200);
  ctx.quadraticCurveTo(W - 16, -208 + wave, W - 38, -202);
  ctx.closePath();
  ink(ctx, '#e70013', 3);
  circle(ctx, W - 12, -220 + wave / 3, 9, '#fff', 0);
  circle(ctx, W - 11, -220 + wave / 3, 6.5, '#e70013', 0);
  circle(ctx, W - 8.8, -220 + wave / 3, 5.2, '#fff', 0);
  circle(ctx, W - 9, -220 + wave / 3, 2.2, '#e70013', 0);
  ctx.save();
  ctx.translate(W / 2, 0);
  door(ctx);
  ctx.restore();
}

function hangar(ctx: Ctx, W: number, t: number) {
  const vault = (y: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(r, y);
    ctx.lineTo(r, y - 84);
    ctx.bezierCurveTo(r, y - 178, W - r, y - 178, W - r, y - 84);
    ctx.lineTo(W - r, y);
    ctx.closePath();
  };
  vault(-56, 0);
  ink(ctx, '#7f95bf', 4);
  ctx.save();
  ctx.clip();
  for (let x = 20; x < W; x += 26) line(ctx, [x, -250, x, -60], 2.5, '#5f76a3');
  ctx.restore();
  vault(0, 0);
  ink(ctx, '#b9c7e2', 4);
  vault(0, 26);
  ink(ctx, '#2a2f45', 4);
  // Lamp light on the engine
  ctx.save();
  vault(0, 26);
  ctx.clip();
  poly(ctx, [W / 2, -160, 60, 0, W - 60, 0], '#3b4263', 0);
  ctx.restore();
  // Turbofan on its stand
  const cy = -66;
  poly(ctx, [W / 2 - 66, 0, W / 2 - 40, -28, W / 2 + 40, -28, W / 2 + 66, 0], C.yellow, 3.5);
  circle(ctx, W / 2, cy, 57, '#eef2fa', 4);
  circle(ctx, W / 2, cy, 45, C.ink, 3);
  ctx.save();
  ctx.translate(W / 2, cy);
  ctx.rotate(t * 2.2);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(-3, -10);
    ctx.quadraticCurveTo(-14, -30, -3, -42);
    ctx.lineTo(8, -41);
    ctx.quadraticCurveTo(1, -25, 5, -10);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#b8c4dc' : '#93a3c4';
    ctx.fill();
  }
  circle(ctx, 0, 0, 12, C.red, 3);
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 1.2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  // Tool crates
  rect(ctx, 48, -30, 40, 30, C.red, 2);
  rect(ctx, 56, -52, 26, 22, C.blue, 2);
  rect(ctx, W - 90, -36, 44, 36, C.teal, 2);
}

/** Braille for "library". Each number lists the raised dots, 1 to 6. */
const BRAILLE = ['123', '24', '12', '1235', '1', '1235', '13456'];

function library(ctx: Ctx, W: number, t: number) {
  // Dome behind the parapet
  ctx.beginPath();
  ctx.ellipse(W / 2, -168, 76, 72, 0, Math.PI, 0);
  ctx.closePath();
  ink(ctx, C.wall, 4);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = tone(ctx);
  ctx.fillRect(W / 2 + 26, -250, 60, 90);
  ctx.restore();
  line(ctx, [W / 2, -240, W / 2, -262], 4);
  circle(ctx, W / 2, -262, 6, C.yellow);
  block(ctx, W, 132, 44, '#ffe2d1', C.clay);
  // Braille frieze
  rect(ctx, 8, -118, W - 16, 26, C.wall, 3, 2.5);
  BRAILLE.forEach((cell, i) => {
    const x = 34 + i * 39;
    for (let d = 1; d <= 6; d++) circle(ctx, x + (d > 3 ? 9 : 0), -112 + ((d - 1) % 3) * 7.2, 2.7, cell.includes(String(d)) ? C.ink : '#e3dccd', 0);
  });
  // Giant books as pillars
  const books = [[18, 24, 78, C.blue], [44, 20, 66, C.yellow], [66, 26, 82, C.red], [W - 92, 24, 80, C.teal], [W - 66, 22, 66, C.orange], [W - 42, 24, 78, C.blue]] as const;
  for (const [i, [x, w, tall, color]] of books.entries()) {
    // One book after another peeks out of its shelf.
    const h = tall + Math.max(0, Math.sin(t * 1.5 - i * 1.05)) ** 4 * 9;
    rect(ctx, x, -h, w, h, color, 2, 3);
    line(ctx, [x + 4, -h + 11, x + w - 4, -h + 11], 2.5, '#fff');
    line(ctx, [x + 4, -12, x + w - 4, -12], 2.5, '#fff');
  }
  ctx.save();
  ctx.translate(W / 2, 0);
  door(ctx);
  ctx.restore();
}

function lab(ctx: Ctx, W: number, t: number) {
  block(ctx, W, 128, 62, '#d6f5ee', '#8fd6ca');
  // Flask on the roof
  ctx.beginPath();
  const fx = 66;
  ctx.moveTo(fx - 10, -248);
  ctx.lineTo(fx - 10, -212);
  ctx.lineTo(fx - 40, -156);
  ctx.quadraticCurveTo(fx - 42, -146, fx - 30, -146);
  ctx.lineTo(fx + 30, -146);
  ctx.quadraticCurveTo(fx + 42, -146, fx + 40, -156);
  ctx.lineTo(fx + 10, -212);
  ctx.lineTo(fx + 10, -248);
  ctx.closePath();
  ink(ctx, '#f4fffd', 4);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = C.lime;
  ctx.fillRect(fx - 50, -184 + Math.sin(t * 2) * 1.5, 100, 40);
  for (let i = 0; i < 4; i++) circle(ctx, fx - 16 + i * 11, -150 - ((t * 14 + i * 9) % 32), 3.5, '#fff', 1.5);
  ctx.restore();
  rect(ctx, fx - 15, -254, 30, 9, C.wall, 3);
  // Eligibility checklist: met, not met, unknown
  rect(ctx, W - 96, -240, 70, 92, '#fff', 4, 4);
  rect(ctx, W - 76, -248, 30, 14, C.orange, 3);
  [C.leaf, C.red, C.yellow].forEach((color, i) => {
    const y = -216 + i * 23;
    rect(ctx, W - 86, y - 7, 14, 14, color, 2, 2);
    line(ctx, [W - 64, y, W - 36, y], 3.5, '#b9c0cc');
  });
  for (const x of [58, W - 58]) windowAt(ctx, x, -34, 62, 50);
  ctx.save();
  ctx.translate(W / 2, 0);
  door(ctx, C.teal);
  ctx.restore();
}

/** Highest point above the front wall, for markers. */
export const TOP: Record<Building['id'], number> = { er: 226, school: 308, hangar: 226, library: 292, lab: 226 };

/** Sign over each door: height, words, board colour, letter colour, width. */
const SIGNS: Record<Building['id'], [number, string, string, string, number]> = {
  er: [-128, 'EMERGENCY', C.red, '#fff', 146],
  school: [-124, 'SCHOOL', C.yellow, C.ink, 118],
  hangar: [-152, 'HANGAR', C.blue, '#fff', 124],
  library: [-143, 'LIBRARY', C.clay, '#fff', 122],
  lab: [-122, 'TRIALS LAB', C.teal, '#fff', 138],
};

export function drawSign(ctx: Ctx, b: Building) {
  const [y, label, fill, color, w] = SIGNS[b.id];
  sign(ctx, (b.w * TILE) / 2, y, label, fill, color, w);
}

export function drawBuilding(ctx: Ctx, b: Building, t: number) {
  const W = b.w * TILE;
  ({ er, school, hangar, library, lab })[b.id](ctx, W, t);
  drawSign(ctx, b);
}
