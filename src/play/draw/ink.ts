export const C = {
  ink: '#17161d',
  wall: '#fffaf0',
  shade: '#d5def0',
  blue: '#0553f5',
  red: '#ef3b2d',
  yellow: '#ffd400',
  lime: '#c6ff3d',
  orange: '#ff8a1f',
  grass: '#a7cf5b',
  leaf: '#3f8f3a',
  path: '#ffe9bd',
  sand: '#ffd98c',
  sea: '#21b3cd',
  clay: '#d9653b',
  teal: '#17a398',
  glass: '#9be0f5',
};

export type Ctx = CanvasRenderingContext2D;

/** Fills and outlines the current path. */
export function ink(ctx: Ctx, fill: string | CanvasPattern | null, width = 3) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string | CanvasPattern | null, r = 0, width = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ink(ctx, fill, width);
}

export function circle(ctx: Ctx, x: number, y: number, r: number, fill: string | CanvasPattern | null, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ink(ctx, fill, width);
}

export function poly(ctx: Ctx, points: number[], fill: string | null, width = 3) {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ink(ctx, fill, width);
}

export function line(ctx: Ctx, points: number[], width = 3, color = C.ink) {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function text(ctx: Ctx, value: string, x: number, y: number, size: number, fill: string) {
  ctx.font = `${size}px Bangers, Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(value, x, y);
}

let dots: CanvasPattern | null = null;
/** Manga screentone, used for every shadow. */
export function tone(ctx: Ctx): CanvasPattern {
  if (dots) return dots;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 12;
  const t = tile.getContext('2d')!;
  t.fillStyle = 'rgba(23,22,29,.42)';
  for (const [x, y] of [[3, 3], [9, 9]]) {
    t.beginPath();
    t.arc(x, y, 2.1, 0, Math.PI * 2);
    t.fill();
  }
  dots = ctx.createPattern(tile, 'repeat')!;
  dots.setTransform(new DOMMatrix().scale(0.5));
  return dots;
}

/** Repeatable scatter for tufts, paving marks and ripples. */
export const scatter = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
