import type { Ctx } from './ink';

/**
 * Things that never change are painted once and reused as pictures. Painting the whole town
 * stroke by stroke on every frame is far too slow for an ordinary laptop.
 */
interface Picture {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
}
/** Left, top, width and height around the origin, with room for outlines. */
export type Box = [number, number, number, number];

const pictures = new Map<string, Picture>();
let scale = 1;

/** Screen pixels per world unit. Changing it repaints everything at the new sharpness. */
export function setPictureScale(next: number) {
  if (next === scale) return;
  scale = next;
  pictures.clear();
}
/** For when the lettering arrives late. */
export const forgetPictures = () => pictures.clear();

function picture(key: string, [x, y, w, h]: Box, paint: (ctx: Ctx) => void) {
  const ready = pictures.get(key);
  if (ready) return ready;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  paint(ctx);
  const made = { canvas, x, y };
  pictures.set(key, made);
  return made;
}

/** Puts a picture down on whole screen pixels, so it stays crisp. For anything upright. */
export function stamp(ctx: Ctx, key: string, box: Box, paint: (ctx: Ctx) => void) {
  const { canvas, x, y } = picture(key, box, paint);
  const m = ctx.getTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(canvas, Math.round(m.e + x * scale), Math.round(m.f + y * scale));
  ctx.setTransform(m);
}

/** The same for things that turn or stretch. */
export function stampTurned(ctx: Ctx, key: string, box: Box, paint: (ctx: Ctx) => void) {
  const { canvas, x, y } = picture(key, box, paint);
  ctx.drawImage(canvas, x, y, canvas.width / scale, canvas.height / scale);
}
