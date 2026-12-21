import { AMBULANCE, BUILDINGS, COLS, BIG_TREE, SEA_ROW, TILE, TREES, WORLD_H, WORLD_W } from '../world';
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
      circle(ctx, x, y, 3.2, i % 12 ? '#fff' : C.blush, 0);
      circle(ctx, x, y, 1.3, C.yellow, 0);
    } else line(ctx, [x - 4, y - 5, x, y, x + 1, y - 7, x + 2, y, x + 6, y - 4], 1.8, '#86ab58');
  }

  // Beach
  shoreline(ctx, SHORE - 74);
  ctx.fillStyle = C.sand;
  ctx.fill();
  for (let i = 0; i < 160; i++) circle(ctx, scatter(i + 50) * WORLD_W, SHORE - 58 + scatter(i + 77) * 50, 1.6, '#d9bd86', 0);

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
    line(ctx, i % 2 ? [x + 6, y, x + 26, y] : [x + 26, y, x + 26, y + 13], 2, '#dfccb0');
  }
  ctx.restore();

  // Raked gravel around the old cherry tree
  ctx.save();
  ctx.translate(22 * T, 14.6 * T);
  ctx.scale(1, 0.78);
  circle(ctx, 0, 0, 172, '#e9dfd0', 0);
  ctx.strokeStyle = '#cbbda9';
  ctx.lineWidth = 3;
  for (let r = 74; r <= 172; r += 14) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Fallen petals, thickest under the trees
  const petal = (x: number, y: number, i: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 3.6, 2.1, scatter(i) * 3, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 ? '#f9b4cb' : '#fff0f5';
    ctx.fill();
  };
  TREES.forEach(([c, r], n) => {
    for (let i = 0; i < 26; i++) {
      const a = scatter(n * 31 + i) * Math.PI * 2;
      const d = Math.sqrt(scatter(n * 17 + i + 400)) * 74;
      petal((c + 0.5) * T + Math.cos(a) * d, (r + 0.8) * T + Math.sin(a) * d * 0.6, n * 31 + i);
    }
  });
  for (let i = 0; i < 170; i++) {
    const a = scatter(i + 600) * Math.PI * 2;
    const d = Math.sqrt(scatter(i + 900)) * 185;
    petal(22 * T + Math.cos(a) * d, 14.6 * T + Math.sin(a) * d * 0.75, i);
  }
  for (let i = 0; i < 260; i++) petal(scatter(i + 1300) * WORLD_W, scatter(i + 1700) * (SHORE - 20), i);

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
  // Overlapping wave scales, as on old textiles
  ctx.save();
  shoreline(ctx, SHORE + 46);
  ctx.clip();
  for (let row = 0; row < 12; row++) {
    for (let x = -30; x < WORLD_W + 60; x += 56) {
      for (const [r, color] of [[28, '#2f7da3'], [20, '#5fabc8'], [12, '#2f7da3'], [5, '#5fabc8']] as const) circle(ctx, x + (row % 2) * 28, SHORE + 62 + row * 14, r, color, 0);
    }
  }
  ctx.restore();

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
  ctx.ellipse((BIG_TREE.col + 1) * T + 14, (BIG_TREE.row + 2) * T - 8, 62, 24, 0, 0, Math.PI * 2);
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

