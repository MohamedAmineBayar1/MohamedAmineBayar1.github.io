import { drawArt } from './art';
import { ITEMS } from './items';
import {
  CARD_RATIO, SLIDE, VIEW_DISTANCE, carry, clamp, damp, detailPose, galleryPose, hits, isNarrow, mixPose, orbitPose, placeOf, portraitBox, project, ring, rotation, smooth,
  stepOf, tagAlpha, type Pose, type Size,
} from './pose';
import { readView } from './view';
import { CARD_FS, CARD_VS, FULL_VS, GLOW_FS, PORTRAIT_FS, RING_FS, RING_VS, TRAIL_FS } from './shaders';

export interface Frame {
  /** 0 on the opening screen, 1 in the gallery. */
  gallery: number;
  /** How much of the last screen the text below has covered, 0 to 1. */
  covered: number;
  /** The project in the middle. */
  active: number;
}

interface Options {
  onFrame: (f: Frame) => void;
  /** The card under the mouse, or -1. */
  onHover: (index: number) => void;
  onLost: () => void;
}

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
  id: WebGLProgram;
  u: Uniforms;
}

const COLS = 24;
/** One turn of the ring, in seconds. */
const TURN = 95;
/** How long the mouse has to stay on a card before the card answers, in seconds. */
const DWELL = 0.12;
const TRAIL_STEP = 1 / 60;
/** How long the trail stays, in seconds. */
const TRAIL_LIFE = 1.5;

export class Scene {
  /** Which project is open, or -1. */
  open = -1;
  revealAll = false;
  /** The page is dark only; the light look is still drawn when this is false. */
  private dark = true;
  reduced = false;
  /** The name tag of each card, moved along with it on the opening screen. */
  tags: (HTMLElement | null)[] = [];

  private gl: WebGL2RenderingContext;
  private card!: Program;
  private portrait!: Program;
  private trail!: Program;
  private glow!: Program;
  private ringP!: Program;
  private grid!: WebGLVertexArrayObject;
  private empty!: WebGLVertexArrayObject;
  private art: (WebGLTexture | null)[] = ITEMS.map(() => null);
  private face: WebGLTexture | null = null;
  private masks: { tex: WebGLTexture; fbo: WebGLFramebuffer }[] = [];
  private maskSize = { w: 1, h: 1 };

  private view: Size = { w: 1, h: 1 };
  private scale = 1;
  private maxScale = 1;
  private raf = 0;
  private last = 0;
  private clock = 0;
  private turn = 0.35;
  private speed = 1;
  /** Turning the mouse has asked for and the ring still has to do, and how fast it is doing it. */
  private owed = 0;
  private flow = 0;
  private stops = 0;
  private hover = -1;
  /** The card the mouse is passing over, and for how long. */
  private passing = { card: -1, time: 0 };
  private shown = ITEMS.map(() => 0);
  private bloom = ITEMS.map(() => 0);
  private lift = ITEMS.map(() => 0);
  private detail = ITEMS.map(() => 0);
  private faceShown = 0;
  private faceBloom = 0;
  private poses: Pose[] = [];
  private order: number[] = [];
  private tilt = { x: 0, y: 0 };
  /** Halfway between the mouse and the tilt: following in two steps starts and stops softly. */
  private lead = { x: 0, y: 0 };
  /** How much each card leans in to the mouse passing near it. */
  private pull = ITEMS.map(() => ({ x: 0, y: 0, z: 0 }));

  private mouse = { x: 0, y: 0, inside: false, at: -1e9, fine: false };
  private brush = { x: 0, y: 0, press: 0, started: false };
  private debt = 0;
  private slow = { time: 0, frames: 0 };
  private dead = false;
  private cleanup: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement, private opts: Options) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL 2 is not available');
    this.gl = gl;
    this.card = this.program(CARD_VS, CARD_FS);
    this.portrait = this.program(CARD_VS, PORTRAIT_FS);
    this.trail = this.program(FULL_VS, TRAIL_FS);
    this.glow = this.program(FULL_VS, GLOW_FS);
    this.ringP = this.program(RING_VS, RING_FS);
    this.grid = this.buildGrid();
    this.empty = gl.createVertexArray();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.resize();
    this.listen();
    void this.load();
    this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((f) => f());
    const gl = this.gl;
    [...this.art, this.face, ...this.masks.map((m) => m.tex)].forEach((t) => gl.deleteTexture(t));
    this.masks.forEach((m) => gl.deleteFramebuffer(m.fbo));
    [this.card, this.portrait, this.trail, this.glow, this.ringP].forEach((p) => gl.deleteProgram(p.id));
  }

  /** The card at a window position, nearest first, or -1. */
  pick(x: number, y: number): number {
    for (let i = this.order.length - 1; i >= 0; i--) {
      const n = this.order[i];
      if (n < 0) {
        // Cards behind the head and shoulders can't be picked through them.
        const b = portraitBox(this.view);
        const u = (x - (this.view.w - b.w) / 2) / b.w;
        const v = (y - b.top) / b.h;
        if (this.stops < 0.3 && ((u > 0.14 && u < 0.86 && v > 0.08 && v < 0.6) || (u > 0.06 && u < 0.94 && v >= 0.6))) return -1;
      } else if (this.poses[n].alpha > 0.3 && this.shown[n] > 0.5 && hits(this.view, this.poses[n], x, y)) return n;
    }
    return -1;
  }

  /** Jump to where the page is scrolled, without the slide. */
  settle() {
    this.stops = window.scrollY / stepOf(this.view);
  }

  private program(vs: string, fs: string): Program {
    const gl = this.gl;
    const id = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type);
      if (!s) throw new Error('No shader');
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'Shader error');
      gl.attachShader(id, s);
    }
    gl.bindAttribLocation(id, 0, 'a');
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id) ?? 'Link error');
    const u: Uniforms = {};
    const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(id, i)!.name;
      u[name] = gl.getUniformLocation(id, name);
    }
    return { id, u };
  }

  /** A strip of COLS slices, enough to look curved. */
  private buildGrid() {
    const gl = this.gl;
    const pts: number[] = [];
    for (let i = 0; i <= COLS; i++) pts.push(i / COLS, 0, i / COLS, 1);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return vao;
  }

  private upload(source: TexImageSource, premultiply: boolean) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return tex;
  }

  private async load() {
    const img = new Image();
    img.src = '/assets/orbit_portrait.webp';
    img.decode().then(() => !this.dead && (this.face = this.upload(img, true))).catch(() => undefined);
    // The pictures have words on them, so their lettering has to be there first (or given up on).
    const fonts = Promise.all(['600 30px Archivo', '800 expanded 90px Archivo'].map((f) => document.fonts.load(f, 'A6%→−')));
    await Promise.race([fonts.catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
    const size = isNarrow(this.view) ? 0.65 : 1;
    for (let i = 0; i < ITEMS.length; i++) {
      if (this.dead) return;
      this.art[i] = this.upload(drawArt(ITEMS[i].art, size), false);
      await new Promise((r) => setTimeout(r, 30)); // one at a time, so the page stays responsive
    }
  }

  private listen() {
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => {
      window.addEventListener(type, fn, { passive: true });
      this.cleanup.push(() => window.removeEventListener(type, fn));
    };
    const move = (e: PointerEvent) => {
      const m = this.mouse;
      if (m.inside && e.pointerType === 'mouse' && !this.reduced && this.open < 0) this.owed += carry(this.view, e.clientX - m.x, e.clientY - m.y, e.clientX);
      m.x = e.clientX;
      m.y = e.clientY;
      m.fine = e.pointerType === 'mouse' || e.pointerType === 'pen';
      if (!m.inside || !this.brush.started) Object.assign(this.brush, { x: m.x, y: m.y, started: true });
      m.inside = true;
      m.at = performance.now();
    };
    on('pointermove', move);
    on('pointerdown', move);
    on('pointerup', (e) => {
      if (e.pointerType === 'touch') this.mouse.inside = false;
    });
    on('pointercancel', () => (this.mouse.inside = false));
    on('resize', () => this.resize());
    const leave = () => (this.mouse.inside = false);
    document.documentElement.addEventListener('pointerleave', leave);
    this.cleanup.push(() => document.documentElement.removeEventListener('pointerleave', leave));
    const lost = (e: Event) => {
      e.preventDefault();
      if (this.dead) return;
      this.destroy();
      this.opts.onLost();
    };
    this.canvas.addEventListener('webglcontextlost', lost);
    this.cleanup.push(() => this.canvas.removeEventListener('webglcontextlost', lost));
  }

  private resize() {
    const view = readView();
    if (view.w === this.view.w && view.h === this.view.h) return;
    this.view = view;
    this.canvas.style.width = `${view.w}px`;
    this.canvas.style.height = `${view.h}px`;
    this.maxScale = Math.min(window.devicePixelRatio || 1, isNarrow(this.view) ? 2 : 1.5);
    this.scale = Math.min(this.scale === 1 ? this.maxScale : this.scale, this.maxScale);
    this.applyScale();
    this.settle();
    this.buildMasks();
  }

  private applyScale() {
    this.canvas.width = Math.round(this.view.w * this.scale);
    this.canvas.height = Math.round(this.view.h * this.scale);
  }

  private buildMasks() {
    const gl = this.gl;
    this.masks.forEach((m) => {
      gl.deleteTexture(m.tex);
      gl.deleteFramebuffer(m.fbo);
    });
    const k = Math.min(0.5, 960 / this.view.w);
    this.maskSize = { w: Math.max(1, Math.round(this.view.w * k)), h: Math.max(1, Math.round(this.view.h * k)) };
    this.masks = [0, 1].map(() => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.maskSize.w, this.maskSize.h, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fbo };
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Draws fewer pixels when the machine can't keep up. */
  private watchSpeed(dt: number) {
    if (dt > 0.2) return;
    this.slow.time += dt;
    this.slow.frames++;
    if (this.slow.frames < 45) return;
    const mean = this.slow.time / this.slow.frames;
    this.slow = { time: 0, frames: 0 };
    if (mean > 1 / 48 && this.scale > 0.6) {
      this.scale = Math.max(0.6, this.scale * 0.82);
      this.applyScale();
    }
  }

  private tick = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.tick);
    const real = this.last ? (now - this.last) / 1000 : 1 / 60;
    this.last = now;
    const dt = Math.min(real, 0.05);
    this.clock += dt;

    const n = ITEMS.length;
    const want = window.scrollY / stepOf(this.view);
    const near = Math.abs(want - this.stops) < 0.0005;
    this.stops = near || this.reduced ? want : damp(this.stops, want, 9, dt);
    const { gallery, index } = placeOf(this.stops, n);
    const covered = clamp(((this.stops - n) * stepOf(this.view)) / this.view.h);
    const active = Math.round(placeOf(want, n).index);
    this.opts.onFrame({ gallery, covered, active });
    if (covered >= 1 && this.open < 0 && !this.detail.some((d) => d > 0.01)) return; // nothing to see
    this.watchSpeed(real);
    this.move(dt, now, gallery, index);
    this.paintTrail(dt);
    this.draw(gallery, covered);
    this.placeTags(gallery);
  };

  private placeTags(gallery: number) {
    const v = this.view;
    const hero = 1 - smooth(gallery * 4);
    this.poses.forEach((p, i) => {
      const tag = this.tags[i];
      if (!tag || !p) return;
      // Under the mouse the "Open" label already says the name.
      const alpha = hero * this.shown[i] * (1 - this.lift[i]) * tagAlpha(v, this.turn + (i / ITEMS.length) * Math.PI * 2);
      tag.style.visibility = alpha < 0.02 ? 'hidden' : 'visible';
      if (alpha < 0.02) return;
      const at = project(v, p, 0.5, 1);
      // Clear of the switches and the button along the bottom.
      if (!isNarrow(v)) at.y = Math.min(at.y, v.h - 118);
      tag.style.opacity = alpha.toFixed(3);
      tag.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, calc(-100% - 8px))`;
    });
  }

  private move(dt: number, now: number, gallery: number, index: number) {
    const v = this.view;
    const m = this.mouse;
    const opened = this.open >= 0;

    const aim = m.inside && m.fine && !this.reduced ? { x: (m.x / v.w) * 2 - 1, y: (m.y / v.h) * 2 - 1 } : { x: 0, y: 0 };
    this.lead.x = damp(this.lead.x, aim.x, 5.5, dt);
    this.lead.y = damp(this.lead.y, aim.y, 5.5, dt);
    this.tilt.x = damp(this.tilt.x, this.lead.x, 5.5, dt);
    this.tilt.y = damp(this.tilt.y, this.lead.y, 5.5, dt);

    const hover = this.hoverAfterDwell(dt, opened);
    if (hover !== this.hover) {
      this.hover = hover;
      this.opts.onHover(hover);
    }

    if (this.reduced) this.speed = 0;
    // The ring only eases off under the mouse: stopping and starting looked like stumbling.
    this.speed = damp(this.speed, this.reduced || opened ? 0 : hover >= 0 && gallery < 0.5 ? 0.35 : 1, 1.6, dt);
    this.turn += ((dt * Math.PI * 2) / TURN) * this.speed;
    // The ring follows with a little weight: it eases into the movement and glides to a stop.
    this.owed = clamp(this.owed, -0.9, 0.9);
    this.flow = damp(this.flow, this.owed * 4, 16, dt);
    this.turn += this.flow * dt;
    this.owed -= this.flow * dt;

    const target = detailPose(v);
    for (let i = 0; i < ITEMS.length; i++) {
      const rate = this.reduced ? 1000 : 1;
      if (this.art[i]) this.shown[i] = damp(this.shown[i], 1, 3.5 * rate, dt);
      const offset = i - index;
      const centred = gallery * (1 - smooth((Math.abs(offset) - 0.15) / 0.45));
      const full = this.revealAll || this.open === i || centred > 0.5 ? 1 : 0;
      this.bloom[i] = damp(this.bloom[i], full, 3.4 * rate, dt);
      this.lift[i] = damp(this.lift[i], hover === i ? 1 : 0, 5 * rate, dt);
      this.detail[i] = damp(this.detail[i], this.open === i ? 1 : 0, 5.5 * rate, dt);

      const angle = this.turn + (i / ITEMS.length) * Math.PI * 2;
      const a = orbitPose(v, angle, this.tilt);
      // Cards near the mouse float towards it. This depends on the distance, not on touching the
      // card, so nothing jumps when the mouse crosses an edge.
      const dx = m.x - v.w / 2 - a.x;
      const dy = m.y - v.h / 2 - a.y;
      const near = m.inside && m.fine && !this.reduced ? Math.exp(-(dx * dx + dy * dy) / (240 * 240)) : 0;
      const pull = this.pull[i];
      pull.x = damp(pull.x, dx * near * 0.16, 5, dt);
      pull.y = damp(pull.y, dy * near * 0.16, 5, dt);
      pull.z = damp(pull.z, near * 70, 5, dt);
      a.x += pull.x;
      a.y += pull.y;
      a.z += pull.z;
      a.w *= 1 + this.lift[i] * 0.03;
      a.w *= 0.7 + 0.3 * this.shown[i];
      const b = galleryPose(v, offset);
      b.ry += this.tilt.x * 0.07;
      b.rx -= this.tilt.y * 0.05;
      b.w *= 1 + this.lift[i] * 0.012;
      // Each card leaves the ring a moment after the one before it.
      const t = smooth(clamp(gallery * 1.45 - Math.min(Math.abs(offset), 4) * 0.11));
      const p = mixPose(a, b, t);
      p.rz += Math.sin(t * Math.PI) * (offset <= 0 ? -0.26 : 0.2);
      p.z += Math.sin(t * Math.PI) * 60;

      // Opening one card flies it to its place; the others step aside.
      const others = this.detail.reduce((s, d, j) => (j === i ? s : Math.max(s, d)), 0);
      if (others > 0.001) {
        p.alpha *= 1 - smooth(others * 1.6);
        p.x += Math.sign(offset || 1) * others * v.w * 0.12;
        p.z -= others * 160;
      }
      const d = smooth(this.detail[i]);
      const out = d > 0 ? mixPose(p, target, d) : p;
      if (d > 0) {
        out.ry += this.tilt.x * 0.09 * d + Math.sin(d * Math.PI) * 0.25;
        out.rx -= this.tilt.y * 0.07 * d;
      }
      out.alpha *= this.shown[i];
      this.poses[i] = out;
    }
    const away = (i: number) => (this.detail[i] > 0.02 ? 1000 : 0);
    // -1 stands for the portrait, at z = 0.
    this.order = [-1, ...ITEMS.keys()].sort((a, b) => (a < 0 ? 0 : this.poses[a].z + away(a)) - (b < 0 ? 0 : this.poses[b].z + away(b)));

    if (this.face) this.faceShown = damp(this.faceShown, 1, this.reduced ? 1000 : 3, dt);
    this.faceBloom = damp(this.faceBloom, this.revealAll ? 1 : 0, 3, dt);

    // The brush follows the mouse a little late, like something liquid. On its own, it wanders.
    const alone = !m.inside && now - m.at > (m.at < 0 ? 0 : 1400);
    const wander = alone && !this.reduced && gallery < 0.4 && !opened;
    if (wander) {
      const t = this.clock * 0.55;
      const goal = { x: v.w * (0.5 + 0.36 * Math.sin(t)), y: v.h * (0.55 + 0.17 * Math.sin(t * 2.1 + 0.6)) };
      if (!this.brush.started) Object.assign(this.brush, goal, { started: true });
      this.goal = goal;
    } else this.goal = { x: m.x, y: m.y };
    this.brush.press = damp(this.brush.press, (m.inside || wander) && !opened ? 1 : 0, 6, dt);
  }

  /** The card the mouse rests on. It lets go only once the mouse is clearly outside, so edges don't flicker. */
  private hoverAfterDwell(dt: number, opened: boolean) {
    const m = this.mouse;
    if (opened || !m.inside || !m.fine) {
      this.passing = { card: -1, time: 0 };
      return -1;
    }
    const held = this.poses[this.hover];
    const over = this.pick(m.x, m.y);
    if (held && over < 0 && hits(this.view, { ...held, w: held.w * 1.08 }, m.x, m.y)) return this.hover;
    if (over !== this.passing.card) this.passing = { card: over, time: 0 };
    this.passing.time += dt;
    if (over === this.hover) return over;
    return this.passing.time >= DWELL ? over : over < 0 || this.hover < 0 ? -1 : this.hover;
  }

  private goal = { x: 0, y: 0 };

  private paintTrail(dt: number) {
    const gl = this.gl;
    const { id, u } = this.trail;
    this.debt = Math.min(this.debt + dt, TRAIL_STEP * 3);
    if (this.debt < TRAIL_STEP) return;
    gl.useProgram(id);
    gl.bindVertexArray(this.empty);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, this.maskSize.w, this.maskSize.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uPrev, 0);
    gl.uniform2f(u.uView, this.view.w, this.view.h);
    gl.uniform1f(u.uRadius, clamp(this.view.w * 0.042, 34, 70));
    // The trail is kept in 256 levels, so it has to sink by whole levels.
    gl.uniform1f(u.uSink, Math.max(1, Math.round((255 * TRAIL_STEP) / TRAIL_LIFE)) / 255);
    gl.uniform1f(u.uTime, this.clock);
    gl.uniform1f(u.uPress, this.brush.press);
    while (this.debt >= TRAIL_STEP) {
      this.debt -= TRAIL_STEP;
      const from = { x: this.brush.x, y: this.brush.y };
      this.brush.x = damp(from.x, this.goal.x, 13, TRAIL_STEP);
      this.brush.y = damp(from.y, this.goal.y, 13, TRAIL_STEP);
      const [read, write] = this.masks;
      gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform2f(u.uFrom, from.x, this.view.h - from.y);
      gl.uniform2f(u.uTo, this.brush.x, this.view.h - this.brush.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.masks.reverse();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.BLEND);
  }

  private draw(gallery: number, covered: number) {
    const gl = this.gl;
    const v = this.view;
    const { width, height } = this.canvas;
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.masks[0].tex);
    gl.activeTexture(gl.TEXTURE0);

    const opened = this.detail.reduce((a, b) => Math.max(a, b), 0);
    const hero = (1 - smooth(gallery * 1.7)) * (1 - smooth(opened * 1.6));
    const dark = this.dark ? 1 : 0;

    this.drawRing(Math.PI / 2, (Math.PI * 3) / 2, hero * 0.6);
    for (const i of this.order) {
      if (i < 0) {
        const alpha = hero * this.faceShown;
        if (this.face && alpha > 0.004) this.drawPortrait(alpha, gallery, dark);
        this.drawRing(-Math.PI / 2, Math.PI / 2, hero);
      } else this.drawCard(i, gallery, dark);
    }

    const { id, u } = this.glow;
    gl.useProgram(id);
    gl.bindVertexArray(this.empty);
    gl.bindTexture(gl.TEXTURE_2D, this.masks[0].tex);
    gl.uniform1i(u.uMask, 0);
    gl.uniform2f(u.uView, v.w, v.h);
    gl.uniform1f(u.uTime, this.clock);
    gl.uniform1f(u.uDark, dark);
    gl.uniform1f(u.uAlpha, 1 - covered);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private drawRing(from: number, to: number, alpha: number) {
    if (alpha < 0.01) return;
    const gl = this.gl;
    const { id, u } = this.ringP;
    const r = ring(this.view, this.tilt);
    gl.useProgram(id);
    gl.bindVertexArray(this.empty);
    gl.uniform2f(u.uView, this.view.w, this.view.h);
    gl.uniform1f(u.uDist, VIEW_DISTANCE);
    gl.uniform1f(u.uWidth, 1.3);
    gl.uniform2f(u.uArc, from, to);
    gl.uniform4f(u.uRing, r.rx, r.rz, r.drop, r.lean);
    gl.uniform1f(u.uCy, r.cy);
    gl.uniform2f(u.uSway, this.tilt.x, this.tilt.y);
    gl.uniform3f(u.uSlide, SLIDE.x, SLIDE.y, SLIDE.depth);
    const c = this.dark ? [0.7, 0.79, 0.95, 0.4] : [0.28, 0.35, 0.5, 0.45];
    gl.uniform4f(u.uColor, c[0], c[1], c[2], c[3] * alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
  }

  private place(u: Uniforms, p: Pose, h: number) {
    const gl = this.gl;
    gl.uniform2f(u.uSize, p.w, h);
    gl.uniform2f(u.uView, this.view.w, this.view.h);
    gl.uniform1f(u.uDist, VIEW_DISTANCE);
    gl.uniform1f(u.uBend, p.bend);
    gl.uniformMatrix3fv(u.uRot, false, rotation(p));
    gl.uniform3f(u.uPos, p.x, p.y, p.z);
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uMask, 1);
    gl.bindVertexArray(this.grid);
  }

  private drawPortrait(alpha: number, gallery: number, dark: number) {
    const gl = this.gl;
    const { id, u } = this.portrait;
    const b = portraitBox(this.view);
    gl.useProgram(id);
    gl.bindTexture(gl.TEXTURE_2D, this.face);
    const rise = (1 - this.faceShown) * 50 + gallery * 90;
    const pose: Pose = { x: this.tilt.x * -9, y: b.top + b.h / 2 - this.view.h / 2 + rise + 6, z: 0, w: b.w * 1.02, rx: 0, ry: 0, rz: 0, bend: 0, alpha: 1 };
    this.place(u, pose, b.h * 1.02);
    gl.uniform1f(u.uBloom, this.faceBloom);
    // On a phone the words cover the bottom 150 px, so the shirt has to be out of the way by then.
    if (isNarrow(this.view)) gl.uniform2f(u.uLow, Math.max(0.55, 1 - 235 / b.h), Math.max(0.7, 1 - 140 / b.h));
    else gl.uniform2f(u.uLow, 0.58, 0.86);
    gl.uniform1f(u.uAlpha, alpha);
    gl.uniform1f(u.uDark, dark);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2);
  }

  private drawCard(i: number, gallery: number, dark: number) {
    const p = this.poses[i];
    const tex = this.art[i];
    if (!tex || p.alpha < 0.004 || Math.abs(p.x) > this.view.w * 1.1 + p.w) return;
    const gl = this.gl;
    const { id, u } = this.card;
    gl.useProgram(id);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const h = p.w * CARD_RATIO;
    this.place(u, p, h);
    // Look for picture edges about one screen pixel apart, whatever the size.
    gl.uniform2f(u.uTexel, 1 / p.w, 1 / h);
    gl.uniform1f(u.uBloom, Math.max(this.bloom[i], this.lift[i]));
    gl.uniform1f(u.uAlpha, p.alpha);
    gl.uniform1f(u.uDark, dark);
    gl.uniform1f(u.uGhost, 1);
    const back = clamp(-p.z / 400) * (1 - gallery);
    gl.uniform1f(u.uShade, dark ? 1 - back * 0.45 : 1 - back * 0.08);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2);
  }
}
