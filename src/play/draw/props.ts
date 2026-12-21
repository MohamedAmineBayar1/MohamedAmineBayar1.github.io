import { stamp, stampTurned } from './cache';
import { C, circle, ink, line, poly, rect, scatter, tone, type Ctx } from './ink';

/** Puffs of blossom outlined as one shape, with a few open flowers. */
function blossom(ctx: Ctx, puffs: number[][], seed: number) {
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, null, 6);
  for (const [x, y, r] of puffs) circle(ctx, x, y, r, C.sakura, 0);
  for (const [x, y, r] of puffs) circle(ctx, x - r * 0.18, y - r * 0.24, r * 0.66, C.blush, 0);
  puffs.forEach(([x, y, r], i) => {
    for (let k = 0; k < 4; k++) {
      const a = scatter(seed * 7 + i * 5 + k) * Math.PI * 2;
      const d = r * 0.75 * scatter(seed + i * 11 + k * 3);
      circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, k % 2 ? 2.4 : 1.9, k % 2 ? '#fff' : C.rose, 0);
    }
  });
}

/** Which trees are pines, by their place in the list. */
export const isPine = (seed: number) => seed % 6 === 5;

/** Cherry tree, with a pine here and there; the origin is the foot of the trunk. */
export function drawTree(ctx: Ctx, t: number, seed: number) {
  const sway = Math.sin(t * 0.9 + seed) * 0.02;
  if (isPine(seed)) {
    stamp(ctx, 'pine trunk', [-30, -84, 80, 100], (c) => {
      shadow(c);
      line(c, [0, 0, -4, -24, 5, -48, 0, -72], 12);
      line(c, [0, 0, -4, -24, 5, -48, 0, -72], 6.5, C.wood);
    });
    ctx.save();
    ctx.rotate(sway / 2);
    stampTurned(ctx, 'pine needles', [-48, -100, 100, 84], (c) => {
      for (const [x, y, w] of [[-17, -34, 23], [20, -48, 24], [-12, -64, 22], [4, -82, 20]]) {
        c.beginPath();
        c.ellipse(x, y, w, 11, 0, 0, Math.PI * 2);
        ink(c, C.leaf, 3);
        c.beginPath();
        c.ellipse(x - 3, y - 4, w * 0.68, 4.5, 0, 0, Math.PI * 2);
        ink(c, '#77ab62', 0);
      }
    });
    ctx.restore();
    return;
  }
  stamp(ctx, 'cherry trunk', [-30, -50, 80, 66], (c) => {
    shadow(c);
    const trunk = [[0, 0, -2, -16, 0, -34], [-1, -20, -14, -36], [0, -22, 15, -38]];
    for (const b of trunk) line(c, b, 11);
    for (const b of trunk) line(c, b, 5.5, C.wood);
  });
  ctx.save();
  ctx.translate(0, -28);
  ctx.rotate(sway);
  const kind = seed % 4; // four different crowns are plenty
  stampTurned(ctx, `blossom ${kind}`, [-48, -62, 96, 74], (c) => blossom(c, [[-22, -14, 18], [22, -14, 18], [-12, -34, 18], [13, -35, 18], [0, -16, 21]], kind));
  ctx.restore();
}

function shadow(ctx: Ctx) {
  ctx.fillStyle = tone(ctx);
  ctx.beginPath();
  ctx.ellipse(10, 0, 32, 11, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Stone lantern; the origin is its foot. The light itself is added at night. */
export const drawLamp = (ctx: Ctx) => stamp(ctx, 'lantern', [-26, -94, 52, 98], (c) => paintLamp(c));
function paintLamp(ctx: Ctx) {
  rect(ctx, -14, -8, 28, 9, C.stone, 2, 2.8);
  rect(ctx, -6, -40, 12, 33, C.stone, 1, 2.8);
  rect(ctx, -13, -47, 26, 8, C.stone, 2, 2.8);
  rect(ctx, -10, -66, 20, 20, '#ffe7a8', 1, 2.8);
  line(ctx, [0, -66, 0, -46], 2);
  line(ctx, [-10, -56, 10, -56], 2);
  ctx.beginPath();
  ctx.moveTo(-22, -64);
  ctx.quadraticCurveTo(-8, -70, -5, -81);
  ctx.lineTo(5, -81);
  ctx.quadraticCurveTo(8, -70, 22, -64);
  ctx.closePath();
  ink(ctx, C.stone, 3);
  circle(ctx, 0, -85, 5, C.stone, 2.8);
}

/** Bonsai in a glazed tray; the origin is its foot. */
export const drawPot = (ctx: Ctx, seed: number) => stamp(ctx, `bonsai ${seed % 2}`, [-28, -60, 56, 66], (c) => paintPot(c, seed));
function paintPot(ctx: Ctx, seed: number) {
  line(ctx, [0, -14, -7, -24, 3, -34], 8);
  line(ctx, [0, -14, -7, -24, 3, -34], 3.6, C.wood);
  for (const [x, y, w] of [[-11, -30, 11], [10, -36, 12], [0, -47, 11]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, 7.5, 0, 0, Math.PI * 2);
    ink(ctx, seed % 2 ? C.leaf : '#77ab62', 2.6);
  }
  poly(ctx, [-18, -16, 18, -16, 14, -3, -14, -3], seed % 2 ? C.clay : C.blue);
  rect(ctx, -20, -19, 40, 6, seed % 2 ? '#cf7a5f' : '#5478b8', 2, 2.8);
  for (const x of [-12, 7]) rect(ctx, x, -3, 6, 4, C.ink, 0, 0);
}

/** The old cherry tree in the plaza, tied with a sacred rope. The origin is the foot of its trunk. */
export function drawBigTree(ctx: Ctx, t: number) {
  stamp(ctx, 'old trunk', [-56, -116, 116, 128], paintOldTrunk);
  ctx.save();
  ctx.translate(0, -100);
  ctx.rotate(Math.sin(t * 0.7) * 0.012);
  stampTurned(ctx, 'old blossom', [-94, -90, 188, 124], (c) =>
    blossom(c, [[-62, 2, 25], [62, 2, 25], [-44, -30, 28], [44, -31, 28], [-16, -52, 28], [18, -53, 28], [-22, -8, 26], [24, -8, 26], [0, -28, 30]], 3));
  ctx.restore();
}

function paintOldTrunk(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(-40, 2);
  ctx.quadraticCurveTo(-20, -12, -19, -52);
  ctx.lineTo(-46, -92);
  ctx.lineTo(-32, -100);
  ctx.lineTo(-6, -72);
  ctx.lineTo(-2, -110);
  ctx.lineTo(14, -110);
  ctx.lineTo(12, -72);
  ctx.lineTo(38, -102);
  ctx.lineTo(50, -92);
  ctx.lineTo(20, -50);
  ctx.quadraticCurveTo(22, -12, 42, 2);
  ctx.quadraticCurveTo(0, 10, -40, 2);
  ctx.closePath();
  ink(ctx, C.wood, 4);
  line(ctx, [-8, -14, -6, -30], 2.5, '#4c3026');
  line(ctx, [9, -8, 8, -24], 2.5, '#4c3026');
  // Rope with folded paper
  line(ctx, [-20, -45, 0, -39, 21, -45], 11);
  line(ctx, [-20, -45, 0, -39, 21, -45], 6, '#f0d9a2');
  for (const x of [-12, 0, 12]) poly(ctx, [x - 4, -39, x + 4, -39, x + 1, -30, x + 6, -30, x - 2, -17, x, -26, x - 5, -26], '#fff', 1.8);
}

/** Vermilion gate across the path to the sea. The origin is midway between its feet. */
export const drawTorii = (ctx: Ctx) => stamp(ctx, 'torii', [-110, -146, 220, 154], (c) => paintTorii(c));
function paintTorii(ctx: Ctx) {
  for (const s of [-1, 1]) {
    poly(ctx, [s * 60 - 8, 0, s * 54 - 7, -112, s * 54 + 7, -112, s * 60 + 8, 0], C.red, 3.5);
    rect(ctx, s * 60 - 12, -12, 24, 13, C.ink, 2, 2);
  }
  rect(ctx, -80, -90, 160, 13, C.red, 1, 3.5);
  rect(ctx, -13, -112, 26, 24, C.wood, 1, 3);
  rect(ctx, -7, -107, 14, 14, C.yellow, 1, 0);
  ctx.beginPath();
  ctx.moveTo(-102, -138);
  ctx.quadraticCurveTo(0, -120, 102, -138);
  ctx.lineTo(94, -114);
  ctx.quadraticCurveTo(0, -104, -94, -114);
  ctx.closePath();
  ink(ctx, C.red, 4);
  ctx.beginPath();
  ctx.moveTo(-104, -140);
  ctx.quadraticCurveTo(0, -122, 104, -140);
  ctx.lineTo(101, -130);
  ctx.quadraticCurveTo(0, -113, -101, -130);
  ctx.closePath();
  ink(ctx, C.ink, 2);
}

/** Petals on the wind. Each keeps its own place in the town, so they do not stick to the screen. */
export function drawPetals(ctx: Ctx, t: number, view: { x: number; y: number; w: number; h: number }) {
  const wrap = (v: number, size: number) => ((v % size) + size) % size;
  for (let i = 0; i < 64; i++) {
    const speed = 0.7 + scatter(i + 5) * 0.7;
    const x = scatter(i) * 4000 - t * 26 * speed + Math.sin(t * 0.9 + i) * 24;
    const y = scatter(i + 200) * 4000 + t * 34 * speed;
    ctx.save();
    ctx.translate(view.x - 20 + wrap(x - view.x, view.w + 40), view.y - 20 + wrap(y - view.y, view.h + 40));
    ctx.rotate(t * speed + i);
    ctx.scale(1, 0.55 + 0.4 * Math.sin(t * 1.7 * speed + i * 2));
    const pale = i % 3 === 0;
    stampTurned(ctx, pale ? 'pale petal' : 'petal', [-8, -8, 16, 16], (c) => {
      c.beginPath();
      c.moveTo(0, 6);
      c.quadraticCurveTo(-7, 0, -3, -6);
      c.lineTo(0, -4);
      c.lineTo(3, -6);
      c.quadraticCurveTo(7, 0, 0, 6);
      ink(c, pale ? '#fff0f5' : '#ffc4d8', 0);
      c.strokeStyle = C.rose;
      c.lineWidth = 1.1;
      c.stroke();
    });
    ctx.restore();
  }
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
  line(ctx, [-6, -18, 0, -16, 6, -18], 3.2, C.red);
  circle(ctx, 0, -14.5, 2.6, C.yellow, 1.4);
  const blink = Math.sin(t * 0.8) > 0.985;
  for (const x of [-4, 4]) blink ? line(ctx, [x - 2, -26, x + 2, -26], 1.6) : circle(ctx, x, -26, 1.7, C.ink, 0);
}

/** A hidden paper crane; it hovers so a sharp eye can spot it. */
export function drawCrane(ctx: Ctx, t: number, seed: number) {
  ctx.fillStyle = tone(ctx);
  ctx.beginPath();
  ctx.ellipse(2, 0, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -13 - Math.sin(t * 2 + seed) * 3);
  const flap = Math.sin(t * 3 + seed) * 4;
  const color = [C.red, C.blue, C.yellow, C.rose, C.teal][seed % 5];
  poly(ctx, [6, 2, 24, -15, 13, 6], color, 2.4); // tail
  poly(ctx, [-6, 2, -20, -17, -27, -11, -20, -11, -12, 6], color, 2.4); // neck and beak
  poly(ctx, [-3, 0, 9, -27 - flap, 11, 2], '#fff', 2.4); // far wing
  poly(ctx, [-13, 4, 0, -5, 13, 4, 0, 12], color, 2.4);
  poly(ctx, [-9, 2, -5, -29 + flap, 8, 3], '#fff8ee', 2.4); // near wing
  ctx.restore();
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

/** A small sailing boat; the origin is on the waterline. */
export function drawBoat(ctx: Ctx, t: number, hull: string) {
  ctx.save();
  ctx.translate(0, Math.sin(t * 1.3) * 3);
  ctx.rotate(Math.sin(t * 0.9) * 0.04);
  line(ctx, [0, -8, 0, -82], 5);
  poly(ctx, [-27, -74, 27, -74, 31, -22, -31, -22], C.wall, 3.5);
  for (const y of [-61, -48, -35]) line(ctx, [-29, y, 29, y], 2, '#cbbfae');
  poly(ctx, [-50, -16, 52, -16, 36, 8, -36, 8], hull, 3.5);
  line(ctx, [-46, -9, 47, -9], 3, '#fff');
  ctx.restore();
}

/** Bouncing marker over a door not visited yet, or a cherry flower once it is. */
export function drawMarker(ctx: Ctx, t: number, visited: boolean) {
  ctx.save();
  if (visited) {
    // A cherry flower
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-12, -9, -5, -18);
      ctx.lineTo(0, -14);
      ctx.lineTo(5, -18);
      ctx.quadraticCurveTo(12, -9, 0, 0);
      ink(ctx, C.sakura, 2.6);
      ctx.restore();
    }
    circle(ctx, 0, 0, 4.2, C.yellow, 2);
  } else {
    ctx.translate(0, Math.sin(t * 4) * 5);
    poly(ctx, [-8, -20, 8, -20, 8, -4, 18, -4, 0, 16, -18, -4, -8, -4], C.yellow, 3.5);
  }
  ctx.restore();
}
