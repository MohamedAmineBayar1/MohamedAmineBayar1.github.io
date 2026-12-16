// Turns the colour anime portrait into a black-and-white "inked manga" page:
// solid blacks, line art, a 45-degree AM screentone and bare paper.
// Usage: node scripts/ink-avatar.mjs
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../public/assets/', import.meta.url);
const INPUT = fileURLToPath(new URL('anime_user_avatar_transparent.png', root));
const OUTPUT = fileURLToPath(new URL('avatar_ink.png', root));

const INK = [0x11, 0x11, 0x11];
const PAPER = [0xf4, 0xf1, 0xea];

const SOLID_BLACK = 68; // luminance below this is flat ink
const HIGHLIGHT = 207; // luminance above this is bare paper
const CELL = 7; // screentone pitch in px
const TONE_MAX = 0.62; // dot coverage just above SOLID_BLACK
const TONE_MIN = 0.07; // dot coverage just below HIGHLIGHT
const LINE = { fine: 0.7, wide: 3, threshold: 11 }; // dark lines (difference of Gaussians)
const SHINE = { fine: 0.8, wide: 4, threshold: 7 }; // paper strokes inside the blacks
const OUTLINE = 2; // silhouette contour radius in px

const { data, info } = await sharp(INPUT).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const size = width * height;

// Luminance composited on white, so the colour hidden under alpha 0 never bleeds in.
const lum = Buffer.alloc(size);
for (let i = 0; i < size; i++) {
  const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  lum[i] = Math.round((y * a + 255 * (255 - a)) / 255);
}

const filtered = (apply) =>
  apply(sharp(lum, { raw: { width, height, channels: 1 } }))
    .toColourspace('b-w')
    .raw()
    .toBuffer();

const [tone, fine, wide, shineFine, shineWide] = await Promise.all([
  filtered((s) => s.median(3).blur(1.2)),
  filtered((s) => s.blur(LINE.fine)),
  filtered((s) => s.blur(LINE.wide)),
  filtered((s) => s.blur(SHINE.fine)),
  filtered((s) => s.blur(SHINE.wide)),
]);

// Screen thresholds, ranked so that a coverage of c inks exactly a share c of the plane.
const spot = (u, v) => Math.cos((2 * Math.PI * u) / CELL) + Math.cos((2 * Math.PI * v) / CELL);
const SAMPLES = 96;
const ranked = [];
for (let i = 0; i < SAMPLES; i++) {
  for (let j = 0; j < SAMPLES; j++) ranked.push(spot((i * CELL) / SAMPLES, (j * CELL) / SAMPLES));
}
ranked.sort((a, b) => b - a);

const dot = (x, y, coverage) =>
  spot((x + y) * Math.SQRT1_2, (x - y) * Math.SQRT1_2) >
  ranked[Math.floor(coverage * (ranked.length - 1))];

const onContour = (x, y) => {
  for (let dy = -OUTLINE; dy <= OUTLINE; dy++) {
    for (let dx = -OUTLINE; dx <= OUTLINE; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (dx * dx + dy * dy > OUTLINE * OUTLINE) continue;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (data[(ny * width + nx) * 4 + 3] < 128) return true;
    }
  }
  return false;
};

const inked = new Uint8Array(size);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = y * width + x;
    if (data[i * 4 + 3] === 0) continue;

    const t = tone[i];
    let ink;
    if (t < SOLID_BLACK) {
      // Curls, folds and embroidery: local light strokes stay as paper.
      ink = !(shineFine[i] - shineWide[i] > SHINE.threshold);
    } else if (wide[i] - fine[i] > LINE.threshold && fine[i] < HIGHLIGHT) {
      ink = true;
    } else if (t >= HIGHLIGHT) {
      ink = false;
    } else {
      const k = (HIGHLIGHT - t) / (HIGHLIGHT - SOLID_BLACK);
      ink = dot(x, y, TONE_MIN + (TONE_MAX - TONE_MIN) * k);
    }
    inked[i] = ink || onContour(x, y) ? 1 : 0;
  }
}

const out = Buffer.alloc(size * 4);
for (let i = 0; i < size; i++) {
  const alpha = data[i * 4 + 3];
  if (alpha === 0) continue;
  out.set(inked[i] ? INK : PAPER, i * 4);
  out[i * 4 + 3] = alpha;
}

await sharp(out, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile(OUTPUT);
console.log(`wrote ${OUTPUT} (${width}x${height})`);
