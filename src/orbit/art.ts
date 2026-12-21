import type { ArtId } from './items';

/** The pictures on the cards: drawn illustrations, with the projects' real figures. */
export const ART_W = 1280;
export const ART_H = 840;

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function text(c: Ctx, s: string, x: number, y: number, size: number, color: string, weight = 600, align: CanvasTextAlign = 'left', wide = false) {
  c.font = `${weight} ${wide ? 'expanded ' : ''}${size}px Archivo, Arial, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(s, x, y);
}

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke?: string, line = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}

function dot(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}

function path(c: Ctx, pts: [number, number][], stroke: string, width: number) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = 'round';
  c.stroke();
}

function backdrop(c: Ctx, from: string, to: string) {
  const g = c.createLinearGradient(0, 0, ART_W * 0.5, ART_H);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  c.fillStyle = g;
  c.fillRect(0, 0, ART_W, ART_H);
}

/** A jet engine seen from the front, and its remaining life running down. */
function turbofan(c: Ctx) {
  backdrop(c, '#0a5c63', '#04262f');
  const [x, y, R] = [870, 452, 436];
  c.save();
  c.translate(x, y);
  const shell = c.createRadialGradient(0, 0, R * 0.8, 0, 0, R);
  shell.addColorStop(0, '#04161c');
  shell.addColorStop(0.55, '#d8e6e6');
  shell.addColorStop(0.8, '#f7fbfa');
  shell.addColorStop(1, '#8fb3b4');
  dot(c, 0, 0, R, '#fff');
  c.fillStyle = shell;
  c.fill();
  dot(c, 0, 0, R * 0.84, '#03141a');
  for (let i = 0; i < 24; i++) {
    c.save();
    c.rotate((i / 24) * TAU);
    const g = c.createLinearGradient(0, -R * 0.8, R * 0.2, -R * 0.2);
    g.addColorStop(0, i === 3 ? '#ffb26b' : '#7fd0cc');
    g.addColorStop(1, i === 3 ? '#e84a10' : '#0f4a52');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-8, -R * 0.2);
    c.bezierCurveTo(-6, -R * 0.42, -52, -R * 0.62, -34, -R * 0.81);
    c.quadraticCurveTo(12, -R * 0.84, 48, -R * 0.79);
    c.bezierCurveTo(38, -R * 0.6, 40, -R * 0.42, 24, -R * 0.2);
    c.fill();
    c.restore();
  }
  const cone = c.createRadialGradient(-30, -34, 6, 0, 0, R * 0.23);
  cone.addColorStop(0, '#fff3e6');
  cone.addColorStop(0.4, '#ff8a3c');
  cone.addColorStop(1, '#a92c05');
  dot(c, 0, 0, R * 0.23, '#a92c05');
  c.fillStyle = cone;
  c.fill();
  c.beginPath();
  for (let a = 0; a < TAU * 1.6; a += 0.1) c.lineTo(Math.cos(a) * a * 9.5, Math.sin(a) * a * 9.5);
  c.strokeStyle = '#fff';
  c.lineWidth = 9;
  c.stroke();
  c.restore();
  box(c, 56, 452, 470, 330, 26, '#f4faf8');
  text(c, 'Remaining life', 90, 508, 30, '#0a3b42', 700);
  const pts: [number, number][] = [];
  const r = rng(7);
  for (let i = 0; i <= 40; i++) pts.push([90 + i * 10, 566 + (i < 14 ? 0 : ((i - 14) / 26) ** 1.5 * 158) + (r() - 0.5) * 9]);
  path(c, pts, '#0a5c63', 7);
  path(c, [[90, 742], [490, 742]], '#b9cfcd', 3);
  dot(c, 490, 724, 14, '#ff6a1f');
  text(c, '62 → 79%', 56, 136, 78, '#fff', 800, 'left', true);
  text(c, 'test scenarios passed', 60, 184, 34, '#a9dcd8', 500);
}

/** A bar chart that becomes a table, then braille. */
function charts(c: Ctx) {
  backdrop(c, '#ffd84a', '#ffb800');
  const vals = [0.42, 0.68, 0.55, 0.9];
  const tint = ['#1b1a17', '#e5362a', '#1b1a17', '#2f49e0'];
  box(c, 56, 60, 560, 480, 28, '#fffdf4');
  vals.forEach((v, i) => box(c, 110 + i * 122, 490 - v * 370, 84, v * 370, 10, tint[i]));
  path(c, [[92, 492], [586, 492]], '#1b1a17', 5);
  box(c, 664, 60, 560, 480, 28, '#1b1a17');
  ['Bar', 'Value'].forEach((h, i) => text(c, h, 710 + i * 290, 128, 34, '#ffd84a', 700));
  vals.forEach((v, i) => {
    path(c, [[700, 158 + i * 92], [1188, 158 + i * 92]], '#4d4a40', 3);
    dot(c, 724, 206 + i * 92, 13, i === 0 || i === 2 ? '#fffdf4' : tint[i]);
    text(c, 'ABCD'[i], 756, 219 + i * 92, 40, '#fffdf4', 600);
    text(c, String(Math.round(v * 100)), 1000, 219 + i * 92, 40, '#fffdf4', 700);
  });
  // "charts" in braille
  const cells = ['14', '125', '1', '1235', '2345', '234'];
  cells.forEach((cell, i) => {
    for (let d = 1; d <= 6; d++) {
      const x = 92 + i * 84 + (d > 3 ? 34 : 0);
      const y = 622 + ((d - 1) % 3) * 38;
      if (cell.includes(String(d))) dot(c, x, y, 14, '#1b1a17');
      else dot(c, x, y, 5, '#a87a00');
    }
  });
  text(c, '64.8 → 89.5', 1224, 692, 82, '#1b1a17', 800, 'right', true);
  text(c, 'chart-to-table F1', 1222, 742, 34, '#5c4300', 600, 'right');
}

/** Each criterion judged, with the quote that proves it. */
function trials(c: Ctx) {
  backdrop(c, '#d6f5e6', '#8fdcbf');
  box(c, 56, 56, 430, 728, 28, '#0d3b33');
  text(c, 'Patient', 96, 124, 40, '#fff', 700);
  const r = rng(21);
  const marks: Record<number, string> = { 2: '#35c98f', 5: '#ff6f5e', 9: '#35c98f' };
  for (let i = 0; i < 12; i++) {
    const w = 210 + r() * 130;
    box(c, 96, 168 + i * 48, w, 18, 9, '#4b7a70');
    if (marks[i]) box(c, 88, 160 + i * 48, w * 0.72, 34, 10, marks[i]);
  }
  const rows = [['Met', '#12996a', '#e2f8ee'], ['Not met', '#d8412f', '#ffe8e4'], ['Unknown', '#8a6a00', '#fff3cc'], ['Met', '#12996a', '#e2f8ee']];
  rows.forEach(([label, col, bg], i) => {
    const y = 56 + i * 150;
    box(c, 520, y, 704, 128, 24, '#fff');
    dot(c, 584, y + 64, 30, col);
    if (label === 'Met') path(c, [[570, y + 65], [581, y + 76], [599, y + 53]], '#fff', 7);
    else if (label === 'Not met') {
      path(c, [[573, y + 53], [595, y + 75]], '#fff', 7);
      path(c, [[595, y + 53], [573, y + 75]], '#fff', 7);
    } else text(c, '?', 584, y + 79, 42, '#fff', 800, 'center');
    box(c, 642, y + 36, 300 - i * 22, 20, 10, '#0d3b33');
    box(c, 642, y + 74, 220 + i * 18, 14, 7, '#b7cfc7');
    box(c, 1022, y + 36, 172, 56, 28, bg);
    text(c, label, 1108, y + 75, 32, col, 700, 'center');
  });
  text(c, '100%', 520, 768, 104, '#0d3b33', 800, 'left', true);
  text(c, 'of quotes checked', 880, 724, 34, '#0d3b33', 600);
  text(c, 'word for word', 880, 766, 34, '#0d3b33', 600);
}

/** Patients moving through an emergency department. */
function triage(c: Ctx) {
  backdrop(c, '#ff6b4a', '#d92a2a');
  const line = (pts: [number, number][]) => path(c, pts, 'rgba(255,255,255,.45)', 12);
  line([[150, 420], [420, 420]]);
  line([[420, 420], [560, 200], [860, 200], [1130, 200]]);
  line([[420, 420], [860, 420], [1130, 420]]);
  line([[420, 420], [560, 640], [860, 640], [1130, 640]]);
  const r = rng(5);
  const flow = (y: number, n: number, col: string) => {
    for (let i = 0; i < n; i++) dot(c, 590 + (i / n) * 400 + r() * 18, y, 17, col);
  };
  flow(200, 3, '#fff');
  flow(420, 6, '#ffe08a');
  flow(640, 9, '#2b1033');
  for (let i = 0; i < 5; i++) dot(c, 86 + i * 46, 420, 17, ['#fff', '#ffe08a', '#2b1033', '#ffe08a', '#fff'][i]);
  box(c, 330, 330, 180, 180, 40, '#2b1033');
  path(c, [[352, 424], [386, 424], [404, 384], [430, 462], [446, 424], [488, 424]], '#ff8f6b', 9);
  [['Resuscitation', 200], ['Treatment', 420], ['Fast track', 640]].forEach(([label, y]) => {
    box(c, 960, Number(y) - 62, 264, 124, 28, '#fff');
    text(c, String(label), 1092, Number(y) + 12, 34, '#8a1420', 700, 'center');
  });
  text(c, '−16%', 56, 150, 118, '#fff', 800, 'left', true);
  text(c, 'average wait (simulated)', 62, 200, 34, '#ffd9cf', 500);
  text(c, 'Agents route each arrival', 62, 770, 38, '#fff', 600);
}

/** Cracked concrete with a heatmap on what the network looked at. */
function defects(c: Ctx) {
  backdrop(c, '#b9b6ae', '#8d8a83');
  const r = rng(99);
  for (let i = 0; i < 5200; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.14})` : `rgba(30,28,24,${r() * 0.16})`;
    c.fillRect(r() * ART_W, r() * ART_H, 2 + r() * 5, 2 + r() * 5);
  }
  path(c, [[0, 560], [ART_W, 548]], 'rgba(50,46,40,.4)', 6);
  const crack: [number, number][] = [];
  let y = 60;
  let x = 470;
  while (y < ART_H + 20) {
    crack.push([x, y]);
    y += 16 + r() * 26;
    x += (r() - 0.36) * 52;
  }
  crack.unshift([455, 0]);
  const at = crack[Math.floor(crack.length * 0.5)];
  c.save();
  c.globalCompositeOperation = 'hard-light';
  ([[430, 'rgba(40,60,255,'], [320, 'rgba(0,220,200,'], [225, 'rgba(255,225,0,'], [135, 'rgba(255,40,0,']] as [number, string][]).forEach(([R, col]) => {
    const g = c.createRadialGradient(at[0], at[1], 0, at[0], at[1], R);
    g.addColorStop(0, `${col}.95)`);
    g.addColorStop(0.55, `${col}.6)`);
    g.addColorStop(1, `${col}0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, ART_W, ART_H);
  });
  c.restore();
  path(c, crack, '#1d1a17', 11);
  crack.forEach(([cx, cy], i) => {
    if (i % 4 !== 2) return;
    const s = r() > 0.5 ? 1 : -1;
    path(c, [[cx, cy], [cx + s * (30 + r() * 40), cy + 26], [cx + s * (60 + r() * 70), cy + 34 + r() * 40]], '#1d1a17', 5);
  });
  c.strokeStyle = '#fff';
  c.lineWidth = 7;
  c.beginPath();
  c.roundRect(at[0] - 210, at[1] - 190, 420, 380, 18);
  c.stroke();
  box(c, at[0] - 213, at[1] - 262, 156, 62, 14, '#fff');
  text(c, 'Crack', at[0] - 135, at[1] - 219, 38, '#1d1a17', 700, 'center');
  box(c, 868, 520, 356, 264, 28, '#1d1a17');
  text(c, '92%', 900, 642, 112, '#fff', 800, 'left', true);
  text(c, 'validation accuracy', 904, 696, 32, '#cfcac0', 500);
  ['#2f49ff', '#00dcc8', '#ffe100', '#ff2800'].forEach((col, i) => box(c, 904 + i * 72, 726, 72, 22, 0, col));
}

/** A small landscape, for the video frames. */
function scenery(c: Ctx, x: number, y: number, w: number, h: number, sky: [string, string], hill: string, sun: string, seed: number, radius = 18) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, sky[0]);
  g.addColorStop(1, sky[1]);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  dot(c, x + w * (0.3 + (seed % 5) * 0.1), y + h * 0.42, h * 0.16, sun);
  const r = rng(seed);
  [0.55, 0.78].forEach((base, k) => {
    c.beginPath();
    c.moveTo(x, y + h);
    for (let i = 0; i <= 12; i++) c.lineTo(x + (i / 12) * w, y + h * (base + (r() - 0.5) * 0.26 * (1 - k * 0.5)));
    c.lineTo(x + w, y + h);
    c.fillStyle = hill;
    c.globalAlpha = k ? 1 : 0.6;
    c.fill();
  });
  c.restore();
}

/** Script on the left, film on the right, timeline below. */
function footage(c: Ctx) {
  backdrop(c, '#3a1470', '#170733');
  box(c, 56, 56, 360, 420, 24, '#fff');
  text(c, 'Script', 92, 118, 38, '#2a0d55', 700);
  const r = rng(3);
  const tones = ['#ff7ac3', '#ffb347', '#5fd3ff'];
  for (let i = 0; i < 9; i++) {
    if (i % 3 === 0) box(c, 88, 146 + i * 35, 8, 92, 4, tones[i / 3]);
    box(c, 114, 150 + i * 35, 170 + r() * 90, 16, 8, '#c9bcdf');
  }
  scenery(c, 452, 56, 772, 420, ['#ff5f9e', '#ffc36b'], '#3b0f5c', '#fff2c9', 13, 24);
  dot(c, 838, 266, 58, 'rgba(255,255,255,.94)');
  c.beginPath();
  c.moveTo(820, 234);
  c.lineTo(868, 266);
  c.lineTo(820, 298);
  c.fillStyle = '#3a1470';
  c.fill();
  box(c, 56, 512, 1168, 272, 24, '#0e0422');
  const clips: [number, number, [string, string], string, string][] = [
    [84, 330, ['#ff5f9e', '#ffc36b'], '#3b0f5c', '#fff2c9'],
    [424, 250, ['#1fa2ff', '#b7f0ff'], '#0b4a6f', '#ffffff'],
    [684, 290, ['#ffb347', '#ffe7a8'], '#8a3b12', '#fff'],
    [984, 212, ['#24305e', '#7c6bd6'], '#0d1230', '#ffe9a8'],
  ];
  clips.forEach(([x, w, sky, hill, sun], i) => scenery(c, x, 540, w, 120, sky, hill, sun, 31 + i * 8, 14));
  for (let i = 0; i < 100; i++) {
    const h = 10 + Math.abs(Math.sin(i * 0.5) * Math.sin(i * 0.13)) * 46 + r() * 10;
    box(c, 88 + i * 11.1, 722 - h / 2, 6, h, 3, '#5fd3ff');
  }
  path(c, [[620, 524], [620, 772]], '#fff', 5);
  dot(c, 620, 524, 13, '#fff');
}

/** A blurry episode still and six tries to name the show. */
function episodle(c: Ctx) {
  backdrop(c, '#2743ff', '#0f1ea8');
  scenery(c, 56, 56, 700, 440, ['#0b0f3d', '#6a4bff'], '#080a26', '#ffe08a', 47, 28);
  for (let i = 0; i < 7; i++) {
    for (let k = 0; k < 4; k++) {
      if ((i * 3 + k * 5) % 7 < 3) box(c, 56 + i * 100, 56 + k * 110, 100, 110, 0, 'rgba(120,140,255,.32)');
    }
  }
  text(c, '?', 406, 370, 270, '#fff', 800, 'center', true);
  text(c, 'Episodle', 56, 640, 116, '#fff', 800, 'left', true);
  text(c, 'One mystery episode a day, six tries', 62, 704, 36, '#c5ceff', 500);
  const state = ['no', 'no', 'near', 'yes', '', ''];
  state.forEach((s, i) => {
    const y = 56 + i * 124;
    const fill = s === 'yes' ? '#35d08a' : s === 'near' ? '#ffc53d' : s ? '#ffffff' : 'rgba(255,255,255,.1)';
    box(c, 800, y, 424, 104, 22, fill, s ? undefined : 'rgba(255,255,255,.5)', 4);
    text(c, String(i + 1), 846, y + 69, 48, s ? '#101a78' : '#fff', 800, 'center');
    if (s) box(c, 892, y + 40, s === 'yes' ? 250 : 170 + i * 30, 24, 12, 'rgba(16,26,120,.75)');
  });
}

/** Repair requests on a board. */
function odoo(c: Ctx) {
  backdrop(c, '#f6e9f3', '#dcb9d3');
  box(c, 0, 0, ART_W, 104, 0, '#71305f');
  text(c, 'Maintenance', 56, 68, 42, '#fff', 700);
  text(c, '30 users in production', 1224, 67, 34, '#f3d3e8', 500, 'right');
  const cols: [string, string, number][] = [['New', '#e0457b', 3], ['In progress', '#f0a020', 2], ['Done', '#1f9d7a', 3]];
  cols.forEach(([name, col, n], i) => {
    const x = 56 + i * 396;
    box(c, x, 144, 372, 640, 24, 'rgba(255,255,255,.62)');
    dot(c, x + 40, 190, 12, col);
    text(c, name, x + 66, 202, 36, '#4a1c3d', 700);
    for (let k = 0; k < n; k++) {
      const y = 236 + k * 180;
      box(c, x + 22, y, 328, 158, 18, '#fff');
      box(c, x + 22, y, 12, 158, 6, col);
      box(c, x + 58, y + 32, 190 - k * 24, 20, 10, '#4a1c3d');
      box(c, x + 58, y + 68, 236, 13, 6, '#dcc9d6');
      dot(c, x + 76, y + 118, 19, ['#71305f', '#2f7dd1', '#f0a020'][(i + k) % 3]);
      // A little wrench
      path(c, [[x + 276, y + 128], [x + 306, y + 100]], col, 11);
      c.beginPath();
      c.arc(x + 312, y + 94, 13, -0.2, 4.4);
      c.lineWidth = 9;
      c.strokeStyle = col;
      c.stroke();
    }
  });
}

const DRAW: Record<ArtId, (c: Ctx) => void> = { turbofan, charts, trials, triage, defects, footage, episodle, odoo };

export function drawArt(id: ArtId, scale = 1): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(ART_W * scale);
  canvas.height = Math.round(ART_H * scale);
  const c = canvas.getContext('2d');
  if (c) {
    c.scale(scale, scale);
    DRAW[id](c);
  }
  return canvas;
}
