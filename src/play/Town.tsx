import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { AMBULANCE, BUILDINGS, BIG_TREE, LAMPS, POTS, START, TILE, TORII, TREES, WORLD_H, WORLD_W, buildingAt, doorOf, findPath, moveBy, placeAt, type PlaceId, type Point } from './world';
import type { Side } from './places';
import { CATS, CRANES, PET_REACH, PICK_REACH, near as within } from './surprises';
import { TOUR_SPEED } from './tour';
import { TOP, drawBuilding } from './draw/buildings';
import { forgetPictures, setPictureScale } from './draw/cache';
import { drawGround, drawWaves } from './draw/ground';
import { drawHero, type Facing } from './draw/hero';
import type { Ctx } from './draw/ink';
import { drawNight } from './draw/night';
import { drawAmbulance, drawBigTree, drawBoat, drawCat, drawCrane, drawHearts, drawLamp, drawMarker, drawPetals, drawPot, drawTorii, drawTree } from './draw/props';

export interface TownHandle {
  goTo: (id: PlaceId) => void;
  /** Walks there briskly without counting as the visitor's own walk. */
  tourTo: (id: PlaceId) => void;
  stop: () => void;
}

interface Props {
  ref: Ref<TownHandle>;
  /** Keyboard walking is off while a card or popup is open. */
  paused: boolean;
  /** A card covers part of the view, so the camera leaves room for it. */
  card: Side | 'bottom' | null;
  reduced: boolean;
  night: boolean;
  visited: ReadonlySet<PlaceId>;
  /** The door the character stands at, or null. */
  onNear: (id: PlaceId | null) => void;
  onEnter: (id: PlaceId) => void;
  found: ReadonlySet<number>;
  onCrane: (id: number) => void;
  /** Standing next to a cat. */
  onCat: (close: boolean) => void;
  onPet: () => void;
  /** The visitor started to walk. */
  onWalk: () => void;
  /** Kept above the character's head. */
  bubble: Ref<HTMLDivElement>;
}

const SPEED = 230;
const HEARTS = 1.8;
const KEYS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** The town itself: one canvas, one animation loop. */
export default function Town(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const game = useRef({
    pos: START,
    path: [] as Point[],
    /** Open this door when the current walk ends. */
    goal: null as PlaceId | null,
    keys: new Set<string>(),
    facing: 'down' as Facing,
    walk: 0,
    moving: false,
    near: null as PlaceId | null,
    speed: SPEED,
    /** The cat within reach, and the one the character is walking to. */
    cat: -1,
    catGoal: -1,
    /** Seconds left of hearts, per cat. */
    hearts: CATS.map(() => 0),
    cam: null as Point | null,
    zoom: 1,
  }).current;

  const pet = (i: number) => {
    game.hearts[i] = HEARTS;
    game.facing = CATS[i].at.x < game.pos.x ? 'left' : 'right';
    latest.current.onPet();
  };

  const walkTo = (to: Point, goal: PlaceId | null, tour = false) => {
    if (!tour) latest.current.onWalk();
    game.speed = tour ? TOUR_SPEED : SPEED;
    game.catGoal = -1;
    game.goal = goal;
    game.path = findPath(game.pos, to);
    if (latest.current.reduced && goal) {
      game.pos = doorOf(goal);
      game.path = [];
    }
  };

  useImperativeHandle(props.ref, () => ({
    goTo: (id) => walkTo(doorOf(id), id),
    tourTo: (id) => {
      game.keys.clear();
      walkTo(doorOf(id), id, true);
    },
    stop: () => {
      game.path = [];
      game.goal = null;
    },
  }));

  useEffect(() => {
    if (props.paused) game.keys.clear();
  }, [props.paused, game]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (latest.current.paused || e.ctrlKey || e.metaKey || e.altKey) return;
      // On the volume slider, the arrow keys belong to the slider.
      if ((e.target as HTMLElement).closest?.('input')) return;
      const onControl = (e.target as HTMLElement).closest?.('button, a, input') != null;
      if ((e.code === 'Enter' || e.code === 'Space') && !onControl && game.near) {
        e.preventDefault();
        latest.current.onEnter(game.near);
      } else if ((e.code === 'Enter' || e.code === 'Space') && !onControl && game.cat >= 0 && !e.repeat) {
        e.preventDefault();
        pet(game.cat);
      }
      if (!KEYS[e.code]) return;
      e.preventDefault();
      if (e.repeat) return; // a key held since before a card opened must be pressed again
      game.keys.add(e.code);
      game.path = [];
      game.goal = null;
      game.catGoal = -1;
      game.speed = SPEED;
      latest.current.onWalk();
    };
    const up = (e: KeyboardEvent) => game.keys.delete(e.code);
    const blur = () => game.keys.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [game]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const ground = document.createElement('canvas');
    let groundScale = 0;
    const paintGround = (s: number) => {
      groundScale = s;
      ground.width = Math.round(WORLD_W * s);
      ground.height = Math.round(WORLD_H * s);
      const g = ground.getContext('2d', { alpha: false })!;
      g.scale(s, s);
      drawGround(g);
    };
    // Lettering that arrives late would otherwise stay in the fallback font.
    document.fonts.addEventListener('loadingdone', forgetPictures);

    /** Drops a little on machines that cannot keep up; see `pace`. */
    let quality = 1;
    let dpr = 1;
    let vw = 0;
    let vh = 0;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1) * quality;
      vw = canvas.clientWidth;
      vh = canvas.clientHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      // Small screens see less of the town, not a tinier one; the town always fills the window.
      game.zoom = Math.max(vw < 640 ? 0.8 : clamp(vw / 1400, 0.9, 1.5), vw / WORLD_W, vh / WORLD_H);
      setPictureScale(game.zoom * dpr);
      const s = Math.min(2, game.zoom * dpr);
      if (s !== groundScale) paintGround(s);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const update = (dt: number) => {
      let dx = 0;
      let dy = 0;
      for (const k of game.keys) {
        dx += KEYS[k].x;
        dy += KEYS[k].y;
      }
      dx = Math.sign(dx);
      dy = Math.sign(dy);
      const pushingUp = dy < 0;
      let step = game.speed * dt;
      while (game.path.length && !dx && !dy) {
        const gx = game.path[0].x - game.pos.x;
        const gy = game.path[0].y - game.pos.y;
        const gap = Math.hypot(gx, gy);
        if (gap <= step) {
          game.pos = game.path.shift()!;
          step -= gap;
          if (!game.path.length) break;
        } else {
          dx = gx;
          dy = gy;
        }
      }
      const len = Math.hypot(dx, dy);
      game.moving = len > 0;
      if (len) {
        if (Math.abs(dx) > Math.abs(dy) * 0.9) game.facing = dx > 0 ? 'right' : 'left';
        else game.facing = dy > 0 ? 'down' : 'up';
        game.pos = moveBy(game.pos, (dx / len) * step, (dy / len) * step);
        game.walk += dt * 11;
      }
      const near = placeAt(game.pos);
      if (near !== game.near) {
        game.near = near;
        latest.current.onNear(near);
      }
      game.hearts = game.hearts.map((h) => Math.max(0, h - dt));
      for (const o of CRANES) if (!latest.current.found.has(o.id) && within(game.pos, o.at, PICK_REACH)) latest.current.onCrane(o.id);
      const cat = CATS.findIndex((c) => within(game.pos, c.at, PET_REACH));
      if (cat !== game.cat) {
        game.cat = cat;
        latest.current.onCat(cat >= 0);
      }
      if (cat >= 0 && cat === game.catGoal && !game.path.length) {
        game.catGoal = -1;
        pet(cat);
      }
      if (!near || latest.current.paused) return;
      const arrived = game.goal === near && !game.path.length;
      if (arrived || pushingUp) {
        game.goal = null;
        game.keys.clear();
        game.facing = 'up';
        game.moving = false;
        latest.current.onEnter(near);
      }
    };

    const at = (x: number, y: number, paint: () => void) => {
      ctx.save();
      ctx.translate(x, y);
      paint();
      ctx.restore();
    };

    const render = (t: number, dt: number) => {
      const z = game.zoom;
      const w = vw / z;
      const h = vh / z;
      const wide = vw >= 640;
      const shiftX = !wide || !latest.current.card || latest.current.card === 'bottom' ? 0 : (latest.current.card === 'right' ? 215 : -215) / z;
      const shiftY = latest.current.card === 'bottom' ? h * 0.13 : latest.current.card && !wide ? h * 0.3 : 0;
      const aim = { x: clamp(game.pos.x + shiftX - w / 2, 0, WORLD_W - w), y: clamp(game.pos.y + shiftY - 30 - h / 2, 0, WORLD_H - h) };
      const ease = game.cam && !latest.current.reduced ? 1 - Math.exp(-dt * 7.7) : 1;
      game.cam = game.cam ? { x: game.cam.x + (aim.x - game.cam.x) * ease, y: game.cam.y + (aim.y - game.cam.y) * ease } : aim;
      // Whole screen pixels only: still things then neither blur nor shimmer while walking.
      const snap = (v: number) => Math.round(v * z * dpr) / (z * dpr);
      const cam = { x: snap(clamp(game.cam.x, 0, Math.max(0, WORLD_W - w))), y: snap(clamp(game.cam.y, 0, Math.max(0, WORLD_H - h))) };
      ctx.setTransform(z * dpr, 0, 0, z * dpr, -cam.x * z * dpr, -cam.y * z * dpr);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.drawImage(ground, cam.x * groundScale, cam.y * groundScale, w * groundScale, h * groundScale, cam.x, cam.y, w, h);
      drawWaves(ctx, t);

      const seen = (x: number, y: number, reach: number, tall: number) =>
        x + reach > cam.x && x - reach < cam.x + w && y + 20 > cam.y && y - tall < cam.y + h;
      const items: { y: number; paint: () => void }[] = [];
      const add = (x: number, y: number, reach: number, tall: number, paint: (c: Ctx) => void) => {
        if (seen(x, y, reach, tall)) items.push({ y, paint: () => at(x, y, () => paint(ctx)) });
      };
      for (const b of BUILDINGS) {
        const W = b.w * TILE;
        const x = b.col * TILE;
        const y = (b.row + b.h) * TILE;
        add(x + W / 2, y, W / 2 + 40, 370, () => {
          ctx.translate(-W / 2, 0);
          drawBuilding(ctx, b, t);
        });
      }
      TREES.forEach(([c, r], i) => add((c + 0.5) * TILE, (r + 0.8) * TILE, 60, 100, () => drawTree(ctx, t, i)));
      LAMPS.forEach(([c, r]) => add((c + 0.5) * TILE, (r + 0.85) * TILE, 30, 110, () => drawLamp(ctx)));
      POTS.forEach(([c, r], i) => add((c + 0.5) * TILE, (r + 0.85) * TILE, 30, 60, () => drawPot(ctx, i)));
      add((BIG_TREE.col + 1) * TILE, (BIG_TREE.row + 2) * TILE - 6, 100, 200, () => drawBigTree(ctx, t));
      add(22 * TILE, (TORII[0][1] + 0.7) * TILE, 110, 150, () => drawTorii(ctx));
      add(AMBULANCE.col * TILE, (AMBULANCE.row + 1) * TILE, 130, 90, () => drawAmbulance(ctx, t, latest.current.reduced));
      CATS.forEach((c, i) => add(c.at.x, c.at.y, 30, 120, () => {
        drawCat(ctx, t + i * 3, c.coat);
        if (game.hearts[i] > 0) drawHearts(ctx, 1 - game.hearts[i] / HEARTS);
      }));
      for (const o of CRANES) if (!latest.current.found.has(o.id)) add(o.at.x, o.at.y, 20, 40, () => drawCrane(ctx, t, o.id));
      add(11 * TILE, 27.6 * TILE, 70, 90, () => drawBoat(ctx, t, '#2c4f8f'));
      add(33 * TILE, 28 * TILE, 70, 90, () => drawBoat(ctx, t + 2, '#a94f3c'));
      add(game.pos.x, game.pos.y, 40, 90, () => {
        ctx.scale(1.2, 1.2);
        drawHero(ctx, game.facing, game.walk, game.moving);
      });
      items.sort((a, b) => a.y - b.y).forEach((i) => i.paint());
      drawPetals(ctx, t, { ...cam, w, h });
      if (dusk > 0) drawNight(ctx, dusk, t, { ...cam, w, h }, game.pos);
      // Markers go last, so they stay bright at night.
      for (const b of BUILDINGS) at((b.col + b.w / 2) * TILE, (b.row + b.h) * TILE - TOP[b.id] - 12, () => drawMarker(ctx, t, latest.current.visited.has(b.id)));

      const bubble = (latest.current.bubble as { current: HTMLDivElement | null }).current;
      if (bubble) {
        const half = bubble.offsetWidth / 2 + 12;
        const x = clamp((game.pos.x - cam.x) * z, half, Math.max(half, vw - half));
        bubble.style.transform = `translate(${x}px, ${(game.pos.y - 108 - cam.y) * z}px) translate(-50%, -100%)`;
      }
    };

    /** Every two seconds: below 40 frames a second, draw with fewer pixels, down to two thirds. */
    let frames = 0;
    let since = performance.now() + 1500; // loading does not count
    const pace = (now: number, gap: number) => {
      if (gap > 500) {
        // Back from another tab: start counting afresh.
        frames = 0;
        since = now;
      }
      if (now < since) return;
      frames++;
      if (now - since < 2000) return;
      const fps = (frames * 1000) / (now - since);
      if (fps < 40 && quality > 0.67) {
        quality = Math.max(0.67, quality - 0.17);
        resize();
      }
      frames = 0;
      since = now;
    };

    let last = performance.now();
    let dusk = latest.current.night ? 1 : 0;
    let clock = 0;
    let frame = requestAnimationFrame(function loop(now) {
      const gap = now - last;
      const dt = Math.min(0.1, gap / 1000);
      last = now;
      if (!latest.current.reduced) clock += dt;
      const aim = latest.current.night ? 1 : 0;
      dusk = latest.current.reduced ? aim : clamp(dusk + Math.sign(aim - dusk) * dt * 1.4, 0, 1);
      update(dt);
      render(clock, dt);
      pace(now, gap);
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', forgetPictures);
    };
  }, [game]);

  /** Walks to the tapped spot, or to the door of the tapped building. */
  const point = (e: React.PointerEvent, first: boolean) => {
    const box = canvasRef.current!.getBoundingClientRect();
    const cam = game.cam ?? { x: 0, y: 0 };
    const p = { x: (e.clientX - box.left) / game.zoom + cam.x, y: (e.clientY - box.top) / game.zoom + cam.y };
    const cat = first ? CATS.findIndex((c) => within(p, { x: c.at.x, y: c.at.y - 16 }, 32)) : -1;
    if (cat >= 0) {
      walkTo(CATS[cat].at, null);
      game.catGoal = cat;
      return;
    }
    const id = buildingAt(p) ?? placeAt(p);
    if (id && first) walkTo(doorOf(id), id);
    else if (!id) walkTo(p, null);
  };

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full cursor-pointer touch-none"
      role="img"
      aria-label="A small Japanese seaside town in cherry blossom season, with an emergency room, a school, an aircraft hangar, a clinical trials lab and a library. Use the places buttons below to visit them."
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        (document.activeElement as HTMLElement | null)?.blur();
        point(e, true);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1 && !game.goal && game.catGoal < 0) point(e, false);
      }}
    />
  );
}
