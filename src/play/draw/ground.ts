import { AMBULANCE, BUILDINGS, COLS, JAR, SEA_ROW, TILE, WORLD_H, WORLD_W } from '../world';
import { C, circle, line, scatter, tone, type Ctx } from './ink';

const T = TILE;
const SHORE = SEA_ROW * T - 6;

/** Paths as [x, y, w, h] in tiles. */
const PATHS = [
  [6, 9, 32, 3],
  [20.5, 8, 3, 16],
  [6, 20, 32, 3],
  [7, 9, 2, 12],
  [35, 9, 2, 12],
  [21, 22, 2, 5],
];

function pathShape(ctx: Ctx, grow: number) {
  ctx.beginPath();
  for (const [x, y, w, h] of PATHS) ctx.roundRect(x * T - grow, y * T - grow, w * T + grow * 2, h * T + grow * 2, 22 + grow);
  ctx.moveTo(22 * T + 190 + grow, 14.6 * T);
  ctx.ellipse(22 * T, 14.6 * T, 190 + grow, 150 + grow, 0, 0, Math.PI * 2);
}

function shoreline(ctx: Ctx, y: number) {
  ctx.beginPath();
  ctx.moveTo(0, WORLD_H);
  ctx.lineTo(0, y);
  for (let x = 0; x <= WORLD_W; x += 20) ctx.lineTo(x, y + Math.sin(x / 90) * 7 + Math.sin(x / 37) * 3);
  ctx.lineTo(WORLD_W, WORLD_H);
  ctx.closePath();
}

/** Everything flat and still. Drawn once into an off-screen canvas. */
export function drawGround(ctx: Ctx) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = C.grass;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  for (let i = 0; i < 420; i++) {
    const x = scatter(i) * WORLD_W;
    const y = scatter(i + 999) * SHORE;
    if (i % 6 === 0) {
      circle(ctx, x, y, 3.2, i % 12 ? '#fff' : C.yellow, 0);
      circle(ctx, x, y, 1.3, C.orange, 0);
    } else line(ctx, [x - 4, y - 5, x, y, x + 1, y - 7, x + 2, y, x + 6, y - 4], 1.8, '#6f9f38');
  }

  // Beach
  shoreline(ctx, SHORE - 74);
  ctx.fillStyle = C.sand;
  ctx.fill();
  for (let i = 0; i < 160; i++) circle(ctx, scatter(i + 50) * WORLD_W, SHORE - 58 + scatter(i + 77) * 50, 1.6, '#dfae5a', 0);

  // Paths: one ink outline around all of them, then the fill.
  pathShape(ctx, 3);
  ctx.fillStyle = C.ink;
  ctx.fill();
  pathShape(ctx, 0);
  ctx.fillStyle = C.path;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 520; i++) {
    const x = Math.floor(scatter(i + 7) * COLS) * T;
    const y = Math.floor(scatter(i + 3) * 27 * 2) * (T / 2);
    line(ctx, i % 2 ? [x + 6, y, x + 26, y] : [x + 26, y, x + 26, y + 13], 2, '#e8c98d');
  }
  ctx.restore();

  // Plaza tile rings, a nod to Nabeul's ceramics.
  const cx = 22 * T;
  const cy = 14.6 * T;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.78);
  for (let i = 0; i < 32; i++) {
    ctx.rotate((Math.PI * 2) / 32);
    ctx.beginPath();
    ctx.moveTo(0, -158);
    ctx.lineTo(11, -145);
    ctx.lineTo(0, -132);
    ctx.lineTo(-11, -145);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? C.blue : C.clay;
    ctx.fill();
  }
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 3;
  for (const r of [124, 166]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Sea
  shoreline(ctx, SHORE - 10);
  ctx.fillStyle = '#fff';
  ctx.fill();
  shoreline(ctx, SHORE);
  ctx.fillStyle = C.sea;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  shoreline(ctx, SHORE + 80);
  ctx.fillStyle = '#148fb0';
  ctx.fill();

  // Screentone shadows, falling to the right of anything tall.
  ctx.fillStyle = tone(ctx);
  for (const b of [...BUILDINGS, AMBULANCE]) {
    const [x, y, w, h] = [b.col * T, b.row * T, b.w * T, b.h * T];
    ctx.beginPath();
    ctx.moveTo(x + w, y + 10);
    ctx.lineTo(x + w + 26, y + 34);
    ctx.lineTo(x + w + 26, y + h + 14);
    ctx.lineTo(x + 18, y + h + 14);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse((JAR.col + 1) * T + 14, (JAR.row + 2) * T - 8, 62, 24, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Moving ripples on the water. */
export function drawWaves(ctx: Ctx, t: number) {
  for (let i = 0; i < 26; i++) {
    const x = ((scatter(i) * WORLD_W + t * 10) % (WORLD_W + 80)) - 40;
    const y = SHORE + 26 + scatter(i + 40) * 110 + Math.sin(t * 1.4 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y - 7, x + 16, y);
    ctx.quadraticCurveTo(x + 24, y - 7, x + 32, y);
    ctx.strokeStyle = '#d8f6fb';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

