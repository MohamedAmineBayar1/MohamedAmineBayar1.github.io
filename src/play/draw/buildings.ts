import { TILE, type Building } from '../world';
import { stamp, stampTurned } from './cache';
import { C, circle, ink, line, poly, rect, text, tone, type Ctx } from './ink';

/** Tiled roof with upturned eaves. `y` is the eave line, `h` the rise to the ridge. */
function kawara(ctx: Ctx, x0: number, x1: number, y: number, h: number, color: string, over = 24, inset = 34) {
  const top = y - h;
  ctx.beginPath();
  ctx.moveTo(x0 - over, y - 12);
  ctx.quadraticCurveTo(x0 + inset * 0.55, y - h * 0.3, x0 + inset, top);
  ctx.lineTo(x1 - inset, top);
  ctx.quadraticCurveTo(x1 - inset * 0.55, y - h * 0.3, x1 + over, y - 12);
  ctx.lineTo(x1 + over - 3, y - 1);
  ctx.quadraticCurveTo(x1 + 2, y + 8, x1 - 24, y + 8);
  ctx.lineTo(x0 + 24, y + 8);
  ctx.quadraticCurveTo(x0 - 2, y + 8, x0 - over + 3, y - 1);
  ctx.closePath();
  ink(ctx, color, 4);
  ctx.save();
  ctx.clip();
  // Tile ribs fan out from the ridge to the eave.
  const ribs = Math.round((x1 - x0) / 15);
  for (let i = 0; i <= ribs; i++) {
    const k = i / ribs;
    line(ctx, [x0 + inset + (x1 - x0 - inset * 2) * k, top, x0 - over * 0.6 + (x1 - x0 + over * 1.2) * k, y + 8], 2, 'rgba(20,18,32,.38)');
  }
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.fillRect(x0 - over, top, x1 - x0 + over * 2, h * 0.32);
  ctx.restore();
  line(ctx, [x0 - over + 5, y - 4, x0 + 8, y + 2, x1 - 8, y + 2, x1 + over - 5, y - 4], 2.5, 'rgba(255,255,255,.55)');
  // Ridge with its end tiles
  rect(ctx, x0 + inset - 9, top - 7, x1 - x0 - inset * 2 + 18, 11, color, 4, 3.5);
  for (const x of [x0 + inset - 8, x1 - inset + 8]) circle(ctx, x, top - 4, 6.5, color, 3);
}

/** Plaster front wall in a timber frame. */
function wall(ctx: Ctx, W: number, h: number, color: string, posts: number[]) {
  rect(ctx, 0, -h, W, h, color, 0, 4);
  ctx.fillStyle = tone(ctx);
  ctx.fillRect(2, -h + 8, W - 4, 12);
  rect(ctx, 0, -13, W, 13, C.stone, 0, 3);
  for (const x of [5, W - 5, ...posts]) rect(ctx, x - 5, -h, 10, h, C.wood, 0, 2.5);
}

/** Paper window in a wooden lattice; `y` is its bottom edge. */
function shoji(ctx: Ctx, x: number, y: number, w = 40, h = 46) {
  rect(ctx, x - w / 2, y - h, w, h, C.glass, 1, 3.5);
  for (let i = 1; i < 3; i++) line(ctx, [x - w / 2 + (w * i) / 3, y - h, x - w / 2 + (w * i) / 3, y], 2, C.wood);
  for (let i = 1; i < 4; i++) line(ctx, [x - w / 2, y - (h * i) / 4, x + w / 2, y - (h * i) / 4], 2, C.wood);
}

/** Sliding doors, centred on `x`. */
function door(ctx: Ctx, x: number) {
  ctx.save();
  ctx.translate(x, 0);
  rect(ctx, -36, -92, 72, 92, C.wood, 0, 3.5);
  rect(ctx, -29, -84, 58, 84, C.glass, 0, 2.5);
  for (const x of [-19.5, -10, 10, 19.5]) line(ctx, [x, -84, x, -22], 1.8, C.wood);
  for (const y of [-40, -22]) line(ctx, [-29, y, 29, y], 1.8, C.wood);
  rect(ctx, -29, -22, 58, 22, '#a87650', 0, 2.5);
  line(ctx, [0, -84, 0, 0], 3);
  ctx.restore();
}

/** The curtain over that door, moving in the breeze. */
function curtain(ctx: Ctx, at: number, t: number, kanji: string, color: string) {
  ctx.save();
  ctx.translate(at, 0);
  const n = kanji.length;
  const w = 72 / n;
  for (let i = 0; i < n; i++) {
    const x = -36 + i * w;
    const sway = Math.sin(t * 1.3 + i * 0.9) * 2;
    poly(ctx, [x, -88, x + w, -88, x + w - 1 + sway, -52, x + 1 + sway, -52], color, 2.5);
    text(ctx, kanji[i], x + w / 2 + sway / 2, -69, n > 2 ? 20 : 24, '#fff');
  }
  line(ctx, [-41, -89, 41, -89], 5);
  ctx.restore();
}

/** Red paper lantern hanging from the eaves; the origin is its hook. */
function chochin(ctx: Ctx, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.1 + x) * 0.05);
  line(ctx, [0, 0, 0, 9], 2);
  ctx.beginPath();
  ctx.ellipse(0, 25, 12, 15, 0, 0, Math.PI * 2);
  ink(ctx, C.red, 3);
  for (const dy of [-6, 0, 6]) line(ctx, [-10, 25 + dy, 10, 25 + dy], 1.4, 'rgba(60,10,10,.45)');
  rect(ctx, -7, 7, 14, 5, C.ink, 1, 0);
  rect(ctx, -7, 38, 14, 5, C.ink, 1, 0);
  ctx.restore();
}

function sign(ctx: Ctx, x: number, y: number, label: string, fill: string, color: string, w: number) {
  rect(ctx, x - w / 2 + 4, y - 14, w, 32, C.ink, 3, 0);
  rect(ctx, x - w / 2, y - 18, w, 32, fill, 3, 3.5);
  text(ctx, label, x, y - 1, 19, color, w - 14);
}

function er(ctx: Ctx, W: number) {
  wall(ctx, W, 130, C.wall, [120, W - 120]);
  for (const x of [38, 88, W - 88, W - 38]) shoji(ctx, x, -34);
  kawara(ctx, 0, W, -130, 66, C.tile);
  // Gable with the red cross
  poly(ctx, [W / 2 - 66, -140, W / 2, -218, W / 2 + 66, -140], C.tile, 4);
  poly(ctx, [W / 2 - 46, -142, W / 2, -198, W / 2 + 46, -142], C.wall, 3);
  rect(ctx, W / 2 - 5, -182, 10, 28, C.red, 0, 0);
  rect(ctx, W / 2 - 14, -173, 28, 10, C.red, 0, 0);
  door(ctx, W / 2);
}

/** Tunisian flag in the wind. The origin is its top corner at the pole. */
function flag(ctx: Ctx, t: number) {
  const wave = Math.sin(t * 3) * 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(24, -8 + wave, 60, 2);
  ctx.lineTo(60, 40);
  ctx.quadraticCurveTo(24, 30 + wave, 0, 38);
  ctx.closePath();
  ink(ctx, '#e70013', 3);
  const y = 18 + wave / 3;
  circle(ctx, 29, y, 11.5, '#fff', 0);
  circle(ctx, 30, y, 8.6, '#e70013', 0);
  circle(ctx, 32.6, y, 6.9, '#fff', 0);
  // Five-pointed star inside the crescent
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 2 : 5;
    const angle = (i * Math.PI) / 5 - Math.PI;
    ctx.lineTo(32.4 + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  ctx.closePath();
  ink(ctx, '#e70013', 0);
}

function school(ctx: Ctx, W: number) {
  // Flagpole behind the roof
  line(ctx, [W - 52, -150, W - 52, -262], 4.5, C.ink);
  circle(ctx, W - 52, -264, 5, C.yellow, 2.5);
  wall(ctx, W, 124, C.wall, [118, W - 118]);
  for (const x of [38, 86, W - 86, W - 38]) shoji(ctx, x, -34);
  kawara(ctx, 0, W, -124, 58, C.tile);
  // Clock tower
  rect(ctx, W / 2 - 42, -214, 84, 78, C.wall, 0, 4);
  for (const x of [W / 2 - 38, W / 2 + 38]) rect(ctx, x - 4, -214, 8, 78, C.wood, 0, 2.5);
  kawara(ctx, W / 2 - 42, W / 2 + 42, -214, 38, C.tile, 22, 22);
  circle(ctx, W / 2, -173, 21, '#fff', 3.5);
  door(ctx, W / 2);
}

/** Spinning blades of the engine, around their own centre. */
function fan(ctx: Ctx) {
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(-3, -9);
    ctx.quadraticCurveTo(-13, -27, -3, -38);
    ctx.lineTo(7, -37);
    ctx.quadraticCurveTo(1, -23, 5, -9);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#c3c6d2' : '#9ba2b8';
    ctx.fill();
  }
  circle(ctx, 0, 0, 11, C.red, 3);
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 1.2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function hangar(ctx: Ctx, W: number) {
  // A great timber hall, open at the front
  rect(ctx, 0, -146, W, 146, C.wood, 0, 4);
  for (let x = 14; x < W; x += 14) line(ctx, [x, -146, x, 0], 1.8, 'rgba(20,12,10,.35)');
  rect(ctx, 34, -118, W - 68, 118, '#2b2836', 0, 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(36, -116, W - 72, 116);
  ctx.clip();
  poly(ctx, [W / 2, -150, 70, 0, W - 70, 0], '#453d4c', 0);
  ctx.restore();
  kawara(ctx, 0, W, -146, 74, C.blue, 28, 48);
  // Turbofan on its stand
  const cy = -60;
  poly(ctx, [W / 2 - 66, 0, W / 2 - 40, -24, W / 2 + 40, -24, W / 2 + 66, 0], C.yellow, 3.5);
  circle(ctx, W / 2, cy, 51, '#f3f0ea', 4);
  circle(ctx, W / 2, cy, 41, C.ink, 3);
  rect(ctx, 52, -28, 38, 28, C.clay, 2);
  rect(ctx, 59, -48, 25, 20, C.yellow, 2);
  rect(ctx, W - 92, -34, 42, 34, C.teal, 2);
}

/** Braille for "library". Each number lists the raised dots, 1 to 6. */
const BRAILLE = ['123', '24', '12', '1235', '1', '1235', '13456'];

function library(ctx: Ctx, W: number) {
  // Two pagoda storeys above the reading room
  const mid = W / 2;
  line(ctx, [mid, -304, mid, -346], 5);
  for (const y of [-316, -325, -334]) line(ctx, [mid - 8, y, mid + 8, y], 3.5);
  circle(ctx, mid, -347, 5, C.yellow, 2.5);
  rect(ctx, mid - 42, -272, 84, 40, C.wall, 0, 3.5);
  for (const x of [mid - 20, mid + 20]) shoji(ctx, x, -238, 22, 26);
  kawara(ctx, mid - 42, mid + 42, -270, 32, C.clay, 26, 24);
  rect(ctx, mid - 72, -216, 144, 46, C.wall, 0, 3.5);
  for (const x of [mid - 48, mid, mid + 48]) shoji(ctx, x, -178, 28, 28);
  kawara(ctx, mid - 72, mid + 72, -212, 28, C.clay, 26, 26);
  wall(ctx, W, 132, '#fdeedd', []);
  // Braille frieze
  rect(ctx, 14, -116, W - 28, 24, C.wall, 3, 2.5);
  BRAILLE.forEach((cell, i) => {
    const x = 36 + i * 39;
    for (let d = 1; d <= 6; d++) circle(ctx, x + (d > 3 ? 9 : 0), -111 + ((d - 1) % 3) * 7, 2.7, cell.includes(String(d)) ? C.ink : '#e3dccd', 0);
  });
  kawara(ctx, 0, W, -132, 42, C.clay);
  door(ctx, mid);
}

function flask(ctx: Ctx, fx: number) {
  ctx.beginPath();
  ctx.moveTo(fx - 10, -238);
  ctx.lineTo(fx - 10, -206);
  ctx.lineTo(fx - 36, -156);
  ctx.quadraticCurveTo(fx - 38, -148, fx - 28, -148);
  ctx.lineTo(fx + 28, -148);
  ctx.quadraticCurveTo(fx + 38, -148, fx + 36, -156);
  ctx.lineTo(fx + 10, -206);
  ctx.lineTo(fx + 10, -238);
  ctx.closePath();
}

function lab(ctx: Ctx, W: number) {
  wall(ctx, W, 128, C.wall, [112, W - 112]);
  for (const x of [60, W - 60]) shoji(ctx, x, -30, 70, 54);
  kawara(ctx, 0, W, -128, 58, C.teal);
  ctx.save();
  ctx.translate(0, -42);
  // Flask on the ridge; its liquid moves
  const fx = 86;
  flask(ctx, fx);
  ink(ctx, '#fff', 4);
  rect(ctx, fx - 15, -244, 30, 9, C.wood, 3);
  // Eligibility checklist on a scroll: met, not met, unknown
  rect(ctx, W - 116, -236, 62, 86, '#fffaf0', 0, 3.5);
  for (const y of [-242, -154]) rect(ctx, W - 122, y, 74, 9, C.wood, 4, 3);
  [C.leaf, C.red, C.yellow].forEach((color, i) => {
    const y = -216 + i * 22;
    rect(ctx, W - 108, y - 7, 13, 13, color, 2, 2);
    line(ctx, [W - 88, y, W - 64, y], 3.5, '#c4b9ab');
  });
  ctx.restore();
  door(ctx, W / 2);
}

/** Highest point above the front wall, for markers. */
export const TOP: Record<Building['id'], number> = { er: 230, school: 264, hangar: 240, library: 356, lab: 236 };

/** Sign over each door: height, words, board colour, letter colour, width. */
const SIGNS: Record<Building['id'], [number, string, string, string, number]> = {
  er: [-120, 'EMERGENCY', C.red, '#fff', 140],
  school: [-118, 'SCHOOL', C.wood, '#ffe9c4', 108],
  hangar: [-138, 'HANGAR', C.wood, '#ffe9c4', 116],
  library: [-126, 'LIBRARY', C.wood, '#ffe9c4', 112],
  lab: [-120, 'TRIALS LAB', C.teal, '#fff', 132],
};

export function drawSign(ctx: Ctx, b: Building) {
  const [y, label, fill, color, w] = SIGNS[b.id];
  const x = (b.w * TILE) / 2;
  stamp(ctx, `sign ${b.id}`, [x - w / 2 - 6, y - 24, w + 16, 48], (c) => sign(c, x, y, label, fill, color, w));
}

/** What moves on each building, drawn over its picture on every frame. */
const MOVING: Record<Building['id'], (ctx: Ctx, W: number, t: number) => void> = {
  er(ctx, W, t) {
    circle(ctx, W - 58, -210, 11, Math.sin(t * 5) > 0 ? C.red : '#ffb0a6', 3);
    rect(ctx, W - 73, -207, 30, 9, C.stone, 2, 3);
    curtain(ctx, W / 2, t, '救急', C.red);
  },
  school(ctx, W, t) {
    ctx.save();
    ctx.translate(W - 50, -254);
    flag(ctx, t);
    ctx.restore();
    line(ctx, [W / 2, -173, W / 2 + Math.sin(t / 10) * 14, -173 - Math.cos(t / 10) * 14], 3);
    line(ctx, [W / 2, -173, W / 2 + 9, -169], 3.5, C.red);
    curtain(ctx, W / 2, t, '学校', C.blue);
  },
  hangar(ctx, W, t) {
    ctx.save();
    ctx.translate(W / 2, -60);
    ctx.rotate(t * 2.2);
    stampTurned(ctx, 'fan', [-42, -42, 84, 84], fan);
    ctx.restore();
    for (const x of [66, W - 66]) chochin(ctx, x, -118, t);
  },
  library(ctx, W, t) {
    // Giant books beside the door; one after another peeks out of its shelf.
    const books = [[18, 24, 76, C.blue], [44, 20, 64, C.yellow], [66, 26, 80, C.red], [W - 92, 24, 78, C.teal], [W - 66, 22, 64, C.rose], [W - 42, 24, 76, C.blue]] as const;
    for (const [i, [x, w, tall, color]] of books.entries()) {
      const h = tall + Math.max(0, Math.sin(t * 1.5 - i * 1.05)) ** 4 * 8;
      rect(ctx, x, -h, w, h, color, 2, 3);
      line(ctx, [x + 4, -h + 11, x + w - 4, -h + 11], 2.5, '#fff');
      line(ctx, [x + 4, -12, x + w - 4, -12], 2.5, '#fff');
    }
    curtain(ctx, W / 2, t, '図書館', C.clay);
  },
  lab(ctx, W, t) {
    ctx.save();
    ctx.translate(0, -42);
    const fx = 86;
    flask(ctx, fx);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = C.sakura;
    ctx.fillRect(fx - 50, -184 + Math.sin(t * 2) * 1.5, 100, 40);
    for (let i = 0; i < 4; i++) circle(ctx, fx - 16 + i * 11, -152 - ((t * 14 + i * 9) % 30), 3.5, '#fff', 1.5);
    ctx.restore();
    flask(ctx, fx);
    ink(ctx, null, 4);
    ctx.restore();
    curtain(ctx, W / 2, t, '治験', C.teal);
  },
};

const STILL = { er, school, hangar, library, lab };

export function drawBuilding(ctx: Ctx, b: Building, t: number) {
  const W = b.w * TILE;
  stamp(ctx, b.id, [-40, -TOP[b.id] - 70, W + 80, TOP[b.id] + 80], (c) => STILL[b.id](c, W));
  MOVING[b.id](ctx, W, t);
  drawSign(ctx, b);
}
