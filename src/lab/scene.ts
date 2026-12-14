import { TOPICS, type LatentNode, type NodeKind, type Topic, type Vec3 } from './graph';

/**
 * A tiny 3D point-cloud renderer on a 2D canvas: perspective projection, orbit, zoom, fly-to.
 * No WebGL library: ~50 nodes and a few hundred dust particles are cheap to draw this way,
 * and the page stays light on phones.
 */

export interface SceneOptions {
  mobile: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

interface Camera {
  yaw: number;
  pitch: number;
  dist: number;
  target: Vec3;
}

interface Projected {
  x: number;
  y: number;
  r: number;
  depth: number;
}

const BASE_RADIUS: Record<NodeKind, number> = { project: 7.5, experience: 6.5, education: 6.5, skill: 4 };
const DEFAULT_CAM: Camera = { yaw: 0.65, pitch: 0.28, dist: 8.2, target: [0, 0, 0] };
const INTRO_MS = 2200;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class LatentScene {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private nodes: LatentNode[] = [];
  private byId = new Map<string, LatentNode>();
  private links: [string, string][] = [];
  private dust: Vec3[] = [];
  private topicLabels: { topic: Topic; label: string; pos: Vec3 }[] = [];
  private dark = false;
  private highlight: Set<string> | null = null;
  private focus: Set<string> | null = null;
  private selected: string | null = null;
  private hovered: string | null = null;
  private cam: Camera = { ...DEFAULT_CAM, target: [...DEFAULT_CAM.target] as Vec3 };
  private flight: { from: Camera; to: Camera; start: number; dur: number } | null = null;
  private introStart = performance.now();
  /** Vertical centre as a fraction of the height; eases up on phones while the details sheet is open. */
  private cyFactor = 0.45;
  private lastInteraction = -Infinity;
  private raf = 0;
  private last = performance.now();
  private projected = new Map<string, Projected>();
  private sprites = new Map<string, HTMLCanvasElement>();
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { x: number; y: number; moved: boolean; pinch?: number } | null = null;
  private resizeObserver: ResizeObserver;
  private abort = new AbortController();

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: SceneOptions,
  ) {
    this.ctx = canvas.getContext('2d')!;
    if (opts.reducedMotion) this.introStart = -Infinity;
    if (opts.mobile) this.cam.dist = DEFAULT_CAM.dist + 0.6;

    const count = opts.mobile ? 140 : 320;
    for (let i = 0; i < count; i++) {
      // Points in a soft sphere, denser towards the centre.
      const u = Math.random(), v = Math.random(), r = 2.2 + Math.pow(Math.random(), 0.6) * 4.2;
      const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1);
      this.dust.push([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.75, r * Math.sin(ph) * Math.sin(th)]);
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.bindPointer();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.abort.abort(); // detaches every pointer listener
  }

  // ── Public API ────────────────────────────────────────────────────────────

  setNodes(nodes: LatentNode[], topicLabels: { topic: Topic; label: string; pos: Vec3 }[]) {
    this.nodes = this.opts.mobile ? nodes.filter((n) => n.essential) : nodes;
    this.byId = new Map(this.nodes.map((n) => [n.id, n]));
    const seen = new Set<string>();
    this.links = [];
    for (const n of this.nodes) {
      for (const r of n.related) {
        const key = [n.id, r].sort().join('|');
        if (this.byId.has(r) && !seen.has(key)) {
          seen.add(key);
          this.links.push([n.id, r]);
        }
      }
    }
    this.topicLabels = topicLabels;
  }

  setTheme(dark: boolean) {
    this.dark = dark;
    this.sprites.clear();
  }

  setHighlight(ids: string[] | null) {
    this.highlight = ids && ids.length ? new Set(ids) : null;
  }

  setSelected(id: string | null) {
    this.selected = id;
    const n = id ? this.byId.get(id) : null;
    this.focus = n ? new Set([n.id, ...n.related.filter((r) => this.byId.has(r))]) : null;
  }

  /** Smoothly moves the camera to frame these nodes (or resets when empty). */
  flyTo(ids: string[]) {
    const pts = ids.map((id) => this.byId.get(id)?.pos).filter(Boolean) as Vec3[];
    let to: Camera;
    if (!pts.length) {
      to = { ...this.cam, target: [0, 0, 0], dist: DEFAULT_CAM.dist + (this.opts.mobile ? 0.6 : 0) };
    } else {
      const c: Vec3 = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
      let spread = 0;
      for (const p of pts) spread = Math.max(spread, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      const dist = Math.min(9, Math.max(this.opts.mobile ? 4.6 : 3.6, spread * 2.4 + 2.6 + (this.opts.mobile ? 1 : 0)));
      to = { ...this.cam, target: c, dist };
    }
    this.lastInteraction = performance.now();
    if (this.opts.reducedMotion) {
      this.cam = to;
      return;
    }
    this.flight = { from: { ...this.cam, target: [...this.cam.target] as Vec3 }, to, start: performance.now(), dur: 950 };
  }

  zoom(factor: number) {
    this.cam.dist = Math.min(12, Math.max(2.6, this.cam.dist * factor));
    this.lastInteraction = performance.now();
  }

  // ── Rendering ─────────────────────────────────────────────────────────────

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
  }

  private color(topic: Topic) {
    return this.dark ? TOPICS[topic].dark : TOPICS[topic].light;
  }

  private sprite(color: string) {
    let s = this.sprites.get(color);
    if (!s) {
      s = document.createElement('canvas');
      s.width = s.height = 64;
      const g = s.getContext('2d')!;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, color);
      grad.addColorStop(0.25, color + (this.dark ? '88' : '44'));
      grad.addColorStop(1, color + '00');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      this.sprites.set(color, s);
    }
    return s;
  }

  private project(p: Vec3, expand: number): Projected | null {
    const { yaw, pitch, dist, target } = this.cam;
    const x = p[0] * expand - target[0], y = p[1] * expand - target[1], z = p[2] * expand - target[2];
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const depth = dist - z2;
    if (depth < 0.3) return null;
    const focal = this.opts.mobile ? this.w * 1.25 : Math.min(this.w, this.h) * 0.85;
    const s = focal / depth;
    // On wide screens the cloud sits right of centre, clear of the intro text; always a bit above the search bar.
    const cx = this.w >= 1024 ? this.w * 0.56 : this.w / 2;
    const cyy = this.h * this.cyFactor;
    return { x: cx + x1 * s, y: cyy - y2 * s, r: s / focal, depth };
  }

  private frame = (now: number) => {
    const dt = Math.min(64, now - this.last);
    this.last = now;
    this.update(now, dt);
    this.draw(now);
    this.raf = requestAnimationFrame(this.frame);
  };

  private update(now: number, dt: number) {
    if (this.flight) {
      const t = Math.min(1, (now - this.flight.start) / this.flight.dur);
      const k = ease(t);
      const { from, to } = this.flight;
      this.cam.dist = lerp(from.dist, to.dist, k);
      this.cam.target = [0, 1, 2].map((i) => lerp(from.target[i], to.target[i], k)) as Vec3;
      if (t >= 1) this.flight = null;
    }
    const cyTarget = this.opts.mobile ? (this.selected ? 0.25 : 0.44) : 0.47;
    this.cyFactor += (cyTarget - this.cyFactor) * (this.opts.reducedMotion ? 1 : Math.min(1, dt / 160));

    const idle = !this.drag && !this.selected && now - this.lastInteraction > 4000;
    if (idle && !this.opts.reducedMotion) this.cam.yaw += dt * 0.00009;
  }

  private draw(now: number) {
    const { ctx, w, h, dark } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const intro = Math.min(1, (now - this.introStart) / INTRO_MS);
    const expand = 0.04 + 0.96 * easeOut(intro);
    const active = this.focus ?? this.highlight;

    // Dust: the "rest of the space".
    ctx.fillStyle = dark ? 'rgba(200,210,255,0.35)' : 'rgba(14,16,20,0.18)';
    for (const p of this.dust) {
      const pr = this.project(p, 0.5 + 0.5 * expand);
      if (!pr) continue;
      const size = Math.max(0.6, pr.r * 9);
      ctx.globalAlpha = Math.min(1, 0.9 / pr.depth) * intro;
      ctx.fillRect(pr.x, pr.y, size, size);
    }
    ctx.globalAlpha = 1;

    // Project nodes.
    this.projected.clear();
    for (const n of this.nodes) {
      const pr = this.project(n.pos, expand);
      if (pr) this.projected.set(n.id, { ...pr, r: Math.min(BASE_RADIUS[n.kind] * 1.9, Math.max(2, BASE_RADIUS[n.kind] * pr.r * 6.5)) });
    }

    // Links.
    ctx.lineWidth = 1;
    for (const [a, b] of this.links) {
      const pa = this.projected.get(a), pb = this.projected.get(b);
      if (!pa || !pb) continue;
      const lit = active ? active.has(a) && active.has(b) : false;
      const hoverLit = this.hovered && (a === this.hovered || b === this.hovered);
      if (active && !lit && !hoverLit) continue;
      const na = this.byId.get(a)!;
      ctx.strokeStyle = lit || hoverLit ? this.color(na.kind === 'skill' ? this.byId.get(b)!.topic : na.topic) : dark ? '#ffffff' : '#0e1014';
      ctx.globalAlpha = (lit || hoverLit ? 0.55 : dark ? 0.07 : 0.08) * intro;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Nodes, far to near.
    const order = [...this.projected.entries()].sort((a, b) => b[1].depth - a[1].depth);
    for (const [id, pr] of order) {
      const n = this.byId.get(id)!;
      const color = this.color(n.topic);
      const dim = active && !active.has(id) && id !== this.hovered;
      const emphasis = id === this.selected || id === this.hovered || (active?.has(id) ?? false);
      const r = pr.r * (emphasis ? 1.35 : 1);
      ctx.globalAlpha = dim ? 0.13 : 1;

      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      const glow = Math.min(r * (dark ? 5 : 3.4), dark ? 46 : 30);
      ctx.globalAlpha = (dim ? 0.08 : dark ? 0.9 : 0.5) * Math.min(1, intro * 1.5);
      ctx.drawImage(this.sprite(color), pr.x - glow, pr.y - glow, glow * 2, glow * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = dim ? 0.18 : 1;

      ctx.fillStyle = color;
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.85)' : '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (n.kind === 'project') {
        ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.arc(pr.x, pr.y, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (n.kind === 'experience') {
        ctx.moveTo(pr.x, pr.y - r * 1.2);
        ctx.lineTo(pr.x + r * 1.2, pr.y);
        ctx.lineTo(pr.x, pr.y + r * 1.2);
        ctx.lineTo(pr.x - r * 1.2, pr.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (n.kind === 'education') {
        ctx.rect(pr.x - r, pr.y - r, r * 2, r * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    if (intro > 0.6) this.drawLabels(Math.min(1, (intro - 0.6) / 0.4), active, expand);
  }

  private drawLabels(alpha: number, active: Set<string> | null, expand: number) {
    const { ctx, dark } = this;
    const placed: [number, number, number, number][] = [];
    const overlaps = (x: number, y: number, w: number, h: number) =>
      placed.some(([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b);

    // Topic names first, faint and large.
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    for (const t of this.topicLabels) {
      const pr = this.project(t.pos, expand);
      if (!pr) continue;
      const text = t.label.toUpperCase();
      const tw = ctx.measureText(text).width;
      ctx.globalAlpha = alpha * (active ? 0.25 : 0.75);
      ctx.fillStyle = this.color(t.topic);
      ctx.fillText(text, pr.x - tw / 2, pr.y - 34);
      placed.push([pr.x - tw / 2, pr.y - 42, tw, 16]);
    }

    // Then node labels by priority.
    const priority = (id: string) =>
      id === this.selected ? 0 : id === this.hovered ? 1 : active?.has(id) ? 2 : this.byId.get(id)!.kind === 'project' ? 3 : 4;
    const candidates = [...this.projected.keys()].filter((id) => {
      const n = this.byId.get(id)!;
      if (id === this.selected || id === this.hovered || active?.has(id)) return true;
      if (active) return false;
      return !this.opts.mobile && (n.kind === 'project' || n.kind === 'experience');
    });
    candidates.sort((a, b) => priority(a) - priority(b) || this.projected.get(a)!.depth - this.projected.get(b)!.depth);

    for (const id of candidates) {
      const n = this.byId.get(id)!;
      const pr = this.projected.get(id)!;
      const strong = priority(id) <= 1;
      ctx.font = `${n.kind === 'skill' ? 500 : 600} ${strong ? 14 : 12.5}px Inter, ui-sans-serif, sans-serif`;
      const text = n.label;
      const tw = ctx.measureText(text).width;
      const padX = 7, bh = strong ? 24 : 21;
      const boxW = tw + padX * 2;
      let x = pr.x + pr.r + 8;
      if (x + boxW > this.w - 6) x = pr.x - pr.r - 8 - boxW; // flip left near the edge
      const y = pr.y - bh / 2;
      if (!strong && overlaps(x, y, tw + padX * 2, bh)) continue;
      placed.push([x, y, tw + padX * 2, bh]);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = dark ? 'rgba(10,12,18,0.72)' : 'rgba(255,255,255,0.86)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, tw + padX * 2, bh, 7);
      else ctx.rect(x, y, tw + padX * 2, bh);
      ctx.fill();
      if (strong) {
        ctx.strokeStyle = this.color(n.topic);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = dark ? '#eef0f5' : '#0e1014';
      ctx.fillText(text, x + padX, y + bh / 2 + 0.5);
    }
    ctx.globalAlpha = 1;
  }

  // ── Input ─────────────────────────────────────────────────────────────────

  private hitTest(x: number, y: number) {
    let best: string | null = null;
    let bestD = Infinity;
    const slop = this.opts.mobile ? 18 : 10;
    for (const [id, pr] of this.projected) {
      const d = Math.hypot(pr.x - x, pr.y - y);
      if (d < pr.r + slop && d - pr.depth * 0.5 < bestD) {
        bestD = d - pr.depth * 0.5; // prefer nearer nodes on overlap
        best = id;
      }
    }
    return best;
  }

  private bindPointer() {
    const c = this.canvas;
    const signal = this.abort.signal;
    const local = (e: PointerEvent | WheelEvent) => {
      const r = c.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      const p = local(e);
      this.pointers.set(e.pointerId, p);
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.drag = { x: p.x, y: p.y, moved: true, pinch: Math.hypot(a.x - b.x, a.y - b.y) };
      } else {
        this.drag = { x: p.x, y: p.y, moved: false };
      }
      this.flight = null;
      this.lastInteraction = performance.now();
    }, { signal });

    c.addEventListener('pointermove', (e) => {
      const p = local(e);
      if (this.drag && this.pointers.has(e.pointerId)) {
        this.pointers.set(e.pointerId, p);
        if (this.pointers.size === 2 && this.drag.pinch) {
          const [a, b] = [...this.pointers.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          this.zoom(this.drag.pinch / d);
          this.drag.pinch = d;
          return;
        }
        const dx = p.x - this.drag.x, dy = p.y - this.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) this.drag.moved = true;
        if (this.drag.moved) {
          this.cam.yaw += dx * 0.006;
          this.cam.pitch = Math.max(-1.2, Math.min(1.2, this.cam.pitch + dy * 0.005));
          this.drag.x = p.x;
          this.drag.y = p.y;
          this.lastInteraction = performance.now();
        }
        return;
      }
      if (e.pointerType === 'mouse') {
        const id = this.hitTest(p.x, p.y);
        if (id !== this.hovered) {
          this.hovered = id;
          c.style.cursor = id ? 'pointer' : 'grab';
          this.opts.onHover(id);
        }
      }
    }, { signal });

    const end = (e: PointerEvent) => {
      const p = local(e);
      const wasClick = this.drag && !this.drag.moved && this.pointers.size === 1;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) {
        if (wasClick) this.opts.onSelect(this.hitTest(p.x, p.y));
        this.drag = null;
      }
    };
    c.addEventListener('pointerup', end, { signal });
    c.addEventListener('pointercancel', end, { signal });
    c.addEventListener('pointerleave', () => {
      if (this.hovered) {
        this.hovered = null;
        this.opts.onHover(null);
      }
    }, { signal });

    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.flight = null;
        this.zoom(Math.exp(e.deltaY * 0.0012));
      },
      { passive: false, signal },
    );
  }
}
