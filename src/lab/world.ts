import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C, ISLANDS, TOP, type IslandDef } from './islands';

type Col = string | THREE.Material;
type Updater = (t: number, dt: number) => void;

/** Seeded random numbers, so the world looks the same on every visit. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wobble a cylinder's outline. The same angle gets the same factor, so walls stay vertical. */
function wobble(geo: THREE.BufferGeometry, amp: number, seed: number) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    if (Math.hypot(x, z) < 1e-3) continue;
    const a = Math.atan2(z, x);
    const f = 1 + amp * (0.5 * Math.sin(3 * a + seed) + 0.3 * Math.sin(5 * a + seed * 1.7) + 0.2 * Math.sin(8 * a + seed * 2.3));
    p.setX(i, x * f);
    p.setZ(i, z * f);
  }
  p.needsUpdate = true;
  return geo;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Builder helpers used by islands.ts. Coordinates are local to the current group. */
export class Kit {
  /** Ground height for props placed at the island's root. */
  T = TOP;
  private y0 = TOP;
  constructor(
    public world: World,
    public g: THREE.Group,
    public rand: () => number,
  ) {}

  private m(c: Col) {
    return typeof c === 'string' ? this.world.mat(c) : c;
  }
  add(geo: THREE.BufferGeometry, c: Col, x: number, y: number, z: number, ry = 0) {
    const mesh = new THREE.Mesh(geo, this.m(c));
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    this.g.add(mesh);
    return mesh;
  }
  /** Box sitting on y. */
  box(w: number, h: number, d: number, c: Col, x: number, y: number, z: number, ry = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry);
  }
  cyl(rt: number, rb: number, h: number, c: Col, x: number, y: number, z: number, seg = 8) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y + h / 2, z);
  }
  cone(r: number, h: number, c: Col, x: number, y: number, z: number, seg = 6) {
    return this.add(new THREE.ConeGeometry(r, h, seg), c, x, y + h / 2, z);
  }
  ball(r: number, c: Col, x: number, y: number, z: number, detail = 0) {
    return this.add(new THREE.IcosahedronGeometry(r, detail), c, x, y, z);
  }
  /** Gable roof: triangle across x, ridge along z, base on y. */
  prism(w: number, h: number, d: number, c: Col, x: number, y: number, z: number, ry = 0) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
    return this.add(geo, c, x, y, z, ry);
  }
  private within(g: THREE.Group, y0: number, fn: () => void) {
    const [pg, py] = [this.g, this.y0];
    this.g = g;
    this.y0 = y0;
    fn();
    this.g = pg;
    this.y0 = py;
  }
  /** Static sub-group (gets merged with the island). */
  sub(x: number, y: number, z: number, ry: number, fn: () => void) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    this.g.add(g);
    this.within(g, 0, fn);
    return g;
  }
  /** Animated group (kept separate). */
  dyn(x: number, y: number, z: number, fn?: () => void) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData.dynamic = true;
    this.g.add(g);
    if (fn) this.within(g, 0, fn);
    return g;
  }
  anim(fn: Updater) {
    this.world.updaters.push(fn);
  }
  /** Window pane facing +z (or rotated by ry); y is above the current ground. */
  win(x: number, y: number, z: number, ry = 0) {
    return this.box(0.7, 0.85, 0.08, this.world.winMat, x, this.y0 + y, z, ry);
  }
  glow(x: number, y: number, z: number, scale = 3) {
    const s = new THREE.Sprite(this.world.glowMat);
    s.position.set(x, y, z);
    s.scale.setScalar(scale);
    this.g.add(s);
  }
  house(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    wall: string,
    roof: string,
    o: { door?: string; doorW?: number; doorH?: number; windows?: boolean; ry?: number } = {},
  ) {
    return this.sub(x, this.T, z, o.ry ?? 0, () => {
      this.box(w, h, d, wall, 0, 0, 0);
      this.prism(w + 0.5, Math.min(w * 0.42, 2.6), d + 0.5, roof, 0, h, 0);
      const dw = o.doorW ?? 0.9;
      this.box(dw, o.doorH ?? 1.6, 0.1, o.door ?? C.woodDark, 0, 0, d / 2 + 0.03);
      if (o.windows === false) return;
      const n = Math.max(1, Math.floor(w / 1.8));
      for (let i = 0; i < n; i++) {
        const wx = -w / 2 + ((i + 0.5) * w) / n;
        if (Math.abs(wx) > dw / 2 + 0.45) this.win(wx, h * 0.42, d / 2 + 0.02);
      }
      const ns = Math.max(1, Math.floor(d / 2));
      for (let i = 0; i < ns; i++) this.win(w / 2 + 0.02, h * 0.42, -d / 2 + ((i + 0.5) * d) / ns, Math.PI / 2);
    });
  }
  tree(x: number, z: number, kind: 'round' | 'pine' | 'autumn' | 'pink' | 'palm' = 'round', s = 1) {
    const T = this.T;
    if (kind === 'palm') {
      for (let i = 0; i < 4; i++) {
        const seg = this.cyl(0.16 * s, 0.2 * s, 0.9 * s, C.wood, x + i * 0.12 * s, T + i * 0.85 * s, z, 5);
        seg.rotation.z = -0.12;
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const leaf = this.box(0.5 * s, 0.08, 1.9 * s, '#4caf50', x + 0.5 * s + Math.cos(a) * 0.8 * s, T + 3.5 * s, z + Math.sin(a) * 0.8 * s);
        leaf.rotation.set(0.35, -a + Math.PI / 2, 0);
      }
      return;
    }
    this.cyl(0.16 * s, 0.24 * s, 1.1 * s, C.wood, x, T, z, 5);
    if (kind === 'pine') {
      this.cone(1.15 * s, 2.1 * s, '#3f8f5a', x, T + 0.8 * s, z, 6);
      this.cone(0.85 * s, 1.7 * s, '#4aa064', x, T + 2.0 * s, z, 6);
      return;
    }
    const col = kind === 'autumn' ? '#e98b3a' : kind === 'pink' ? '#f2a7c3' : '#6fbf5b';
    const col2 = kind === 'autumn' ? '#f0b04a' : kind === 'pink' ? '#f7c4d7' : '#86cf6a';
    this.ball(1.15 * s, col, x, T + 1.9 * s, z, 0);
    this.ball(0.8 * s, col2, x + 0.5 * s, T + 2.5 * s, z + 0.3 * s, 0);
  }
  lamp(x: number, z: number) {
    this.cyl(0.06, 0.08, 2.4, C.dark, x, this.T, z, 5);
    this.ball(0.2, this.world.lampMat, x, this.T + 2.55, z, 1);
    this.glow(x, this.T + 2.55, z, 2.6);
  }
  rock(x: number, z: number, s = 1) {
    const m = this.add(new THREE.DodecahedronGeometry(s, 0), '#a5a9ae', x, this.T + s * 0.15, z, this.rand() * 3);
    m.scale.y = 0.6;
  }
}

/* ---------------- Shaders ---------------- */

const WATER_VS = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const WATER_FS = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep, uShallow, uFoam, uLine, uHorizon, uCam;
uniform vec4 uIsl[40];
uniform int uCount;
varying vec3 vWorld;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = vWorld.xz;
  float d = 1e4;
  for (int i = 0; i < 40; i++) {
    if (i >= uCount) break;
    d = min(d, length(p - uIsl[i].xy) - uIsl[i].z);
  }
  float shallow = smoothstep(15.0, 0.0, d);
  vec3 col = mix(uDeep, uShallow, shallow * shallow);

  // Topographic contour lines drifting slowly
  float k = fbm(p * 0.022 + vec2(uTime * 0.006, uTime * 0.004)) * 10.0;
  float fk = fract(k);
  float dl = min(fk, 1.0 - fk);
  float lw = fwidth(k);
  float lines = (1.0 - smoothstep(lw * 0.6, lw * 1.6, dl)) * (1.0 - shallow * 0.7);
  col = mix(col, uLine, lines * 0.32);

  // Foam on the shore and ripples moving outward
  float shore = 1.0 - smoothstep(0.0, 1.4, abs(d - 0.6 - 0.35 * sin(uTime * 1.3 + p.x * 0.2)));
  float rp = fract((d - uTime * 1.1) / 4.0);
  float ripples = (1.0 - smoothstep(0.0, 0.1, abs(rp - 0.5))) * smoothstep(11.0, 1.5, d) * step(0.0, d);
  col = mix(col, uFoam, max(shore * 0.9, ripples * 0.45));

  // Glints
  vec2 cell = floor(p * 0.35);
  float h = hash(cell);
  float glint = step(0.975, h) * (1.0 - smoothstep(0.0, 0.08, length(fract(p * 0.35) - 0.5)));
  col += glint * (0.5 + 0.5 * sin(uTime * 3.0 + h * 60.0)) * 0.6 * uFoam;

  float fog = smoothstep(170.0, 460.0, length(vWorld - uCam));
  col = mix(col, uHorizon, fog);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const SKY_VS = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SKY_FS = /* glsl */ `
uniform vec3 uTop, uHorizon;
varying vec3 vDir;
void main() {
  float h = clamp(vDir.y, 0.0, 1.0);
  gl_FragColor = vec4(mix(uHorizon, uTop, pow(h, 0.55)), 1.0);
  #include <colorspace_fragment>
}`;

/* ---------------- Palettes for day and night ---------------- */

const DAY = {
  top: '#4b9be8',
  horizon: '#cfe6fb',
  deep: '#2f86d6',
  shallow: '#5fd8d2',
  foam: '#ffffff',
  line: '#e8f6ff',
  hemiSky: '#ffffff',
  hemiGround: '#8bb07a',
  hemi: 1.45,
  sun: '#fff1d6',
  sunI: 2.3,
  cloud: '#ffffff',
};
const NIGHT = {
  top: '#050a1c',
  horizon: '#1a2a55',
  deep: '#0a1d45',
  shallow: '#185a73',
  foam: '#a9c3ea',
  line: '#5d80c4',
  hemiSky: '#6176c2',
  hemiGround: '#1a2235',
  hemi: 0.55,
  sun: '#a9bcff',
  sunI: 0.6,
  cloud: '#34406b',
};

/* ---------------- The world ---------------- */

interface Stop {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  /** View shift as fractions of the screen, to leave room for the title or a card. */
  off: [number, number];
  boat: THREE.Vector3;
}

export interface WorldOptions {
  mobile: boolean;
  reducedMotion: boolean;
  night: boolean;
}

const RING_CENTER = new THREE.Vector3(0, 0, -46);
const RING_R = 58;

export class World {
  readonly stopCount = ISLANDS.length;
  updaters: Updater[] = [];

  winMat = new THREE.MeshLambertMaterial({ color: '#3f6593', emissive: '#ffc561', emissiveIntensity: 0, flatShading: true });
  lampMat = new THREE.MeshLambertMaterial({ color: '#fff3c4', emissive: '#ffe08a', emissiveIntensity: 0.2, flatShading: true });
  screenMat = new THREE.MeshLambertMaterial({ color: '#1a2a6b', emissive: '#3b6bff', emissiveIntensity: 0.6, flatShading: true });
  linkMat = new THREE.LineBasicMaterial({ color: '#c6ff3d', transparent: true, opacity: 0.7 });
  scanMat = new THREE.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  beamMat = new THREE.MeshBasicMaterial({ color: '#ffe7a3', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
  smokeMat = new THREE.MeshLambertMaterial({ color: '#d9dde3', transparent: true, opacity: 0.8, flatShading: true });
  cloudMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25, flatShading: true });
  glowMat: THREE.SpriteMaterial;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private hemi = new THREE.HemisphereLight();
  private sun = new THREE.DirectionalLight();
  private water: THREE.ShaderMaterial;
  private skyMat: THREE.ShaderMaterial;
  private skyGroup = new THREE.Group();
  private starsMat: THREE.PointsMaterial;
  private sunDisc: THREE.Mesh;
  private moonDisc: THREE.Mesh;
  private clouds: THREE.Mesh[] = [];
  private boat = new THREE.Group();
  private wakeMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  private islandGroups: THREE.Group[] = [];
  private labelAnchors: THREE.Vector3[] = [];
  private labels: (HTMLElement | null)[] = [];
  private stops: Stop[] = [];
  private mats = new Map<string, THREE.Material>();

  private p = 0;
  private pTarget = 0;
  private night: number;
  private nightTarget: number;
  private time = 0;
  private intro = 0;
  private last = performance.now();
  private raf = 0;
  private w = 1;
  private h = 1;
  private boatHeading = Math.PI;
  private lastBoat = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  private abort = new AbortController();

  constructor(
    canvas: HTMLCanvasElement,
    private opts: WorldOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 1.75));
    this.renderer.shadowMap.enabled = !opts.mobile;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.night = this.nightTarget = opts.night ? 1 : 0;
    if (opts.reducedMotion) this.intro = 1;

    this.camera = new THREE.PerspectiveCamera(opts.mobile ? 55 : 42, 1, 0.5, 2400);
    this.glowMat = new THREE.SpriteMaterial({
      map: this.glowTexture(),
      color: '#ffd27a',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });

    this.scene.fog = new THREE.Fog('#cfe6fb', 170, 520);
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.sun.castShadow = !opts.mobile;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 320 });
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;

    // Sky dome, stars, sun and moon all follow the camera.
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VS,
      fragmentShader: SKY_FS,
      uniforms: { uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() } },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), this.skyMat);
    dome.renderOrder = -2;
    this.skyGroup.add(dome);
    const starGeo = new THREE.BufferGeometry();
    const sr = rng(7);
    const pts: number[] = [];
    for (let i = 0; i < (opts.mobile ? 350 : 700); i++) {
      const a = sr() * Math.PI * 2;
      const y = 0.08 + sr() * 0.92;
      const rr = Math.sqrt(1 - y * y);
      pts.push(Math.cos(a) * rr * 900, y * 900, Math.sin(a) * rr * 900);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.starsMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const stars = new THREE.Points(starGeo, this.starsMat);
    stars.renderOrder = -1;
    this.skyGroup.add(stars);
    this.sunDisc = new THREE.Mesh(new THREE.CircleGeometry(38, 24), new THREE.MeshBasicMaterial({ color: '#fff6c9', fog: false, transparent: true }));
    this.moonDisc = new THREE.Mesh(new THREE.CircleGeometry(26, 24), new THREE.MeshBasicMaterial({ color: '#f1f4ff', fog: false, transparent: true, opacity: 0 }));
    for (const disc of [this.sunDisc, this.moonDisc]) {
      disc.position.set(380, 300, -760);
      disc.lookAt(0, 0, 0);
      disc.renderOrder = -1;
      this.skyGroup.add(disc);
    }
    this.moonDisc.position.set(-320, 260, -800);
    this.moonDisc.lookAt(0, 0, 0);
    this.scene.add(this.skyGroup);

    // Sea
    const islandsForWater: THREE.Vector4[] = [];
    this.water = new THREE.ShaderMaterial({
      vertexShader: WATER_VS,
      fragmentShader: WATER_FS,
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color() },
        uShallow: { value: new THREE.Color() },
        uFoam: { value: new THREE.Color() },
        uLine: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uCam: { value: new THREE.Vector3() },
        uIsl: { value: Array.from({ length: 40 }, () => new THREE.Vector4()) },
        uCount: { value: 0 },
      },
    });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), this.water);
    sea.rotation.x = -Math.PI / 2;
    this.scene.add(sea);

    // Tour islands on a ring
    const n = ISLANDS.length;
    const jr = rng(3);
    ISLANDS.forEach((def, i) => {
      const a = (i / n) * Math.PI * 2 * -1;
      const rad = RING_R + (jr() - 0.5) * 8;
      const pos = new THREE.Vector3(RING_CENTER.x + Math.sin(a) * rad, 0, RING_CENTER.z + Math.cos(a) * rad);
      const g = this.makeIsland(def, pos, i);
      this.islandGroups.push(g);
      this.labelAnchors.push(pos.clone().setY(def.labelY));
      islandsForWater.push(new THREE.Vector4(pos.x, pos.z, def.r, 0));
    });

    // Small decorative islets
    const fr = rng(11);
    const fillers = opts.mobile ? 8 : 16;
    for (let i = 0; i < fillers; i++) {
      const inside = i < 3;
      const a = inside ? (i / 3) * Math.PI * 2 + 0.6 : Math.PI * (0.35 + fr() * 1.3) + (i % 2 ? 0 : Math.PI * 0.9);
      const rad = inside ? 18 + fr() * 6 : RING_R + 34 + fr() * 90;
      const pos = new THREE.Vector3(RING_CENTER.x + Math.sin(a) * rad, 0, RING_CENTER.z + Math.cos(a) * rad);
      if (pos.z > 40 && !inside) continue;
      const r = inside ? 3 + fr() * 1.5 : 4 + fr() * 4;
      this.makeIslet(pos, r, fr);
      islandsForWater.push(new THREE.Vector4(pos.x, pos.z, r, 0));
    }
    islandsForWater.slice(0, 40).forEach((v, i) => this.water.uniforms.uIsl.value[i].copy(v));
    this.water.uniforms.uCount.value = Math.min(40, islandsForWater.length);

    this.makeClouds(opts.mobile ? 8 : 16);
    this.makeBoat();
    this.makeStops();

    this.resize();
    window.addEventListener('resize', () => this.resize(), { signal: this.abort.signal });
    this.applyNight();
    this.raf = requestAnimationFrame(this.frame);
  }

  /* ---------- Public API ---------- */

  setProgress(p: number) {
    this.pTarget = Math.min(this.stopCount - 1, Math.max(0, p));
    if (this.opts.reducedMotion) this.p = this.pTarget;
  }
  setNight(night: boolean) {
    this.nightTarget = night ? 1 : 0;
  }
  setLabels(els: (HTMLElement | null)[]) {
    this.labels = els;
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    this.abort.abort();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });
    this.mats.forEach((m) => m.dispose());
    this.renderer.dispose();
  }

  /* ---------- Materials ---------- */

  mat(color: string) {
    let m = this.mats.get(color);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, flatShading: true });
      this.mats.set(color, m);
    }
    return m;
  }
  glowing(color: string, intensity = 0.9) {
    const key = `glow:${color}:${intensity}`;
    let m = this.mats.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity, flatShading: true });
      this.mats.set(key, m);
    }
    return m;
  }
  private glowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ---------- Building ---------- */

  private makeIsland(def: IslandDef, pos: THREE.Vector3, index: number) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const out = pos.clone().sub(RING_CENTER);
    g.rotation.y = Math.atan2(out.x, out.z);
    this.scene.add(g);
    const k = new Kit(this, g, rng(100 + index));
    this.base(k, def.r, index);
    // Every island gets a dock on the side the camera comes from.
    const dockA = this.dockAngle(index);
    k.sub(Math.sin(dockA) * def.r * 0.72, 0, Math.cos(dockA) * def.r * 0.72, dockA, () => {
      const len = def.r * 0.28 + 3.2;
      k.box(1.8, 0.2, len, C.wood, 0, 0.75, len / 2);
      for (let z = 1; z < len; z += 1.8) for (const x of [-0.8, 0.8]) k.cyl(0.12, 0.12, 2.2, C.woodDark, x, -1.3, z, 5);
    });
    def.build(k);
    this.bake(g);
    return g;
  }

  private makeIslet(pos: THREE.Vector3, r: number, rand: () => number) {
    const g = new THREE.Group();
    g.position.copy(pos);
    g.rotation.y = rand() * 6;
    this.scene.add(g);
    const k = new Kit(this, g, rand);
    this.base(k, r, Math.floor(rand() * 100));
    const kinds = ['round', 'pine', 'autumn', 'pink', 'palm'] as const;
    const trees = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < trees; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * r * 0.45;
      k.tree(Math.cos(a) * d, Math.sin(a) * d, kinds[Math.floor(rand() * kinds.length)], 0.8 + rand() * 0.5);
    }
    if (rand() > 0.5) k.rock(r * 0.4, -r * 0.3, 0.6 + rand() * 0.4);
    this.bake(g);
  }

  /** Sand ring, earth cliff and a grass cap. */
  private base(k: Kit, r: number, seed: number) {
    const sand = wobble(new THREE.CylinderGeometry(r, r * 1.12, 1.6, 16), 0.07, seed + 0.5);
    k.add(sand, '#f1dca7', 0, -0.2, 0);
    const cliff = wobble(new THREE.CylinderGeometry(r * 0.8, r * 0.84, 1.1, 14), 0.06, seed);
    k.add(cliff, '#c9a97a', 0, TOP - 0.7, 0);
    const grass = wobble(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.18, 14), 0.06, seed);
    k.add(grass, '#7cc36b', 0, TOP - 0.09, 0);
  }

  /** Merge every static mesh of a group into one mesh per material (few draw calls). */
  private bake(group: THREE.Group) {
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert();
    const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const baked: THREE.Mesh[] = [];
    const visit = (o: THREE.Object3D) => {
      if (o.userData.dynamic) {
        o.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.castShadow = this.renderer.shadowMap.enabled;
        });
        return;
      }
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const src = mesh.geometry;
        const geo = src.index ? src.toNonIndexed() : src.clone();
        for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal') geo.deleteAttribute(name);
        geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
        const mat = mesh.material as THREE.Material;
        if (!buckets.has(mat)) buckets.set(mat, []);
        buckets.get(mat)!.push(geo);
        baked.push(mesh);
        src.dispose();
      }
      o.children.forEach(visit);
    };
    group.children.forEach(visit);
    baked.forEach((m) => m.removeFromParent());
    buckets.forEach((geos, mat) => {
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) return;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = mesh.receiveShadow = this.renderer.shadowMap.enabled;
      group.add(mesh);
    });
  }

  private makeClouds(count: number) {
    const r = rng(21);
    for (let i = 0; i < count; i++) {
      const parts: THREE.BufferGeometry[] = [];
      const puffs = 4 + Math.floor(r() * 3);
      for (let j = 0; j < puffs; j++) {
        const s = 4 + r() * 5;
        const geo = new THREE.IcosahedronGeometry(s, 1).toNonIndexed();
        geo.deleteAttribute('uv');
        geo.scale(1, 0.62, 0.85);
        geo.translate((j - puffs / 2) * 5 + r() * 2, r() * 2.5, r() * 4);
        parts.push(geo);
      }
      const merged = mergeGeometries(parts, false)!;
      parts.forEach((p) => p.dispose());
      const cloud = new THREE.Mesh(merged, this.cloudMat);
      cloud.position.set(-300 + r() * 600, 42 + r() * 30, -330 + r() * 380);
      cloud.userData.speed = 0.8 + r() * 1.2;
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }
  }

  private makeBoat() {
    const k = new Kit(this, this.boat, rng(5));
    const hull = (scale: number, depth: number, col: string, y: number) => {
      const s = new THREE.Shape();
      s.moveTo(-0.8 * scale, 1.7 * scale);
      s.lineTo(0.8 * scale, 1.7 * scale);
      s.lineTo(0.8 * scale, -0.7 * scale);
      s.lineTo(0, -2.1 * scale);
      s.lineTo(-0.8 * scale, -0.7 * scale);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);
      k.add(geo, col, 0, y, 0);
    };
    hull(1.04, 0.3, C.cobalt, -0.2);
    hull(1, 0.75, C.white, 0.05);
    hull(1.01, 0.12, C.lime, 0.55);
    k.box(1.1, 0.55, 1, C.white, 0, 0.75, -0.3);
    const ws = k.box(1.05, 0.42, 0.06, C.glass, 0, 1.25, 0.22);
    ws.rotation.x = -0.5;
    k.cyl(0.2, 0.24, 0.55, C.lime, 0, 0.8, -0.95, 6);
    k.ball(0.2, '#c9905f', 0, 1.55, -0.95, 1);
    k.box(0.44, 0.1, 0.44, C.cobalt, 0, 1.68, -0.95);
    const wake = new THREE.Shape();
    wake.moveTo(-0.6, 1.4);
    wake.lineTo(0.6, 1.4);
    wake.lineTo(2.4, 9);
    wake.lineTo(-2.4, 9);
    wake.closePath();
    const wm = new THREE.Mesh(new THREE.ShapeGeometry(wake).rotateX(-Math.PI / 2), this.wakeMat);
    wm.position.y = 0.06;
    this.boat.add(wm);
    this.boat.traverse((o) => ((o as THREE.Mesh).isMesh && o !== wm ? (o.castShadow = this.renderer.shadowMap.enabled) : null));
    this.scene.add(this.boat);
  }

  private dockAngle(i: number) {
    return i % 2 ? -0.75 : 0.75;
  }

  private makeStops() {
    const mobile = this.opts.mobile;
    const D = mobile ? 46 : 38;
    const H = mobile ? 26 : 18;
    ISLANDS.forEach((def, i) => {
      const c = this.islandGroups[i].position;
      const out = c.clone().sub(RING_CENTER).normalize();
      const baseA = Math.atan2(out.x, out.z);
      const dockA = baseA + this.dockAngle(i);
      const boat = new THREE.Vector3(c.x + Math.sin(dockA) * (def.r + 3.5), 0, c.z + Math.cos(dockA) * (def.r + 3.5));
      const yaw = baseA + (i % 2 ? -0.42 : 0.42);
      const pos = new THREE.Vector3(c.x + Math.sin(yaw) * D, H, c.z + Math.cos(yaw) * D);
      const target = new THREE.Vector3(c.x, 3, c.z);
      this.stops.push({ pos, target, off: mobile ? [0, 0.2] : [-0.19, 0], boat });
    });
    // Stop 0 is the overview of the whole archipelago.
    this.stops[0] = {
      ...this.stops[0],
      pos: mobile ? new THREE.Vector3(0, 120, 150) : new THREE.Vector3(-6, 52, 96),
      target: mobile ? new THREE.Vector3(0, 0, -50) : new THREE.Vector3(-6, 0, -44),
      off: mobile ? [0, -0.14] : [-0.17, -0.12],
    };
  }

  /* ---------- Frame ---------- */

  private resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
  }

  private applyNight() {
    const n = this.night;
    const lerp = (a: string, b: string, out: THREE.Color) => out.set(a).lerp(this.tmpColor.set(b), n);
    const u = this.water.uniforms;
    lerp(DAY.top, NIGHT.top, this.skyMat.uniforms.uTop.value);
    lerp(DAY.horizon, NIGHT.horizon, this.skyMat.uniforms.uHorizon.value);
    u.uHorizon.value.copy(this.skyMat.uniforms.uHorizon.value);
    (this.scene.fog as THREE.Fog).color.copy(this.skyMat.uniforms.uHorizon.value);
    lerp(DAY.deep, NIGHT.deep, u.uDeep.value);
    lerp(DAY.shallow, NIGHT.shallow, u.uShallow.value);
    lerp(DAY.foam, NIGHT.foam, u.uFoam.value);
    lerp(DAY.line, NIGHT.line, u.uLine.value);
    lerp(DAY.hemiSky, NIGHT.hemiSky, this.hemi.color);
    lerp(DAY.hemiGround, NIGHT.hemiGround, this.hemi.groundColor);
    this.hemi.intensity = DAY.hemi + (NIGHT.hemi - DAY.hemi) * n;
    lerp(DAY.sun, NIGHT.sun, this.sun.color);
    this.sun.intensity = DAY.sunI + (NIGHT.sunI - DAY.sunI) * n;
    lerp(DAY.cloud, NIGHT.cloud, this.cloudMat.color);
    this.cloudMat.emissiveIntensity = 0.25 * (1 - n);
    this.winMat.emissiveIntensity = n * 1.7;
    this.lampMat.emissiveIntensity = 0.2 + n * 2.6;
    this.glowMat.opacity = n * 0.9;
    this.beamMat.opacity = n * 0.2;
    this.starsMat.opacity = n;
    (this.sunDisc.material as THREE.MeshBasicMaterial).opacity = 1 - n;
    (this.moonDisc.material as THREE.MeshBasicMaterial).opacity = n;
    this.linkMat.color.set(n > 0.5 ? '#c6ff3d' : '#2f5bd3');
  }
  private tmpColor = new THREE.Color();

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const reduced = this.opts.reducedMotion;
    if (!reduced) this.time += dt;
    const t = this.time;

    // Smooth scroll and theme transitions
    this.p += (this.pTarget - this.p) * (reduced ? 1 : 1 - Math.exp(-dt * 4.5));
    if (Math.abs(this.nightTarget - this.night) > 0.001) {
      this.night += (this.nightTarget - this.night) * (reduced ? 1 : 1 - Math.exp(-dt * 3));
      this.applyNight();
    }
    if (this.intro < 1) this.intro = Math.min(1, this.intro + dt / 2.8);
    const introE = ease(this.intro);

    // Islands rise from the sea during the intro, one after another
    if (this.intro < 1 || this.islandGroups[0].position.y !== 0) {
      this.islandGroups.forEach((g, i) => {
        const k = clamp01(this.intro * 1.7 - i * 0.06);
        g.position.y = -7 * (1 - ease(k));
      });
    }

    // Camera along the tour
    const i = Math.min(this.stopCount - 2, Math.floor(this.p));
    const f = ease(clamp01(this.p - i));
    const a = this.stops[i];
    const b = this.stops[i + 1];
    const cam = this.camera;
    cam.position.lerpVectors(a.pos, b.pos, f);
    cam.position.y += Math.sin(Math.PI * f) * 9;
    cam.position.y += (1 - introE) * 45;
    cam.position.z += (1 - introE) * 60;
    const target = this.tmp.lerpVectors(a.target, b.target, f);
    cam.lookAt(target);
    const ox = a.off[0] + (b.off[0] - a.off[0]) * f;
    const oy = a.off[1] + (b.off[1] - a.off[1]) * f;
    cam.setViewOffset(this.w, this.h, this.w * ox, this.h * oy, this.w, this.h);

    // Shadow camera follows what we look at
    this.sun.position.set(target.x + 60, target.y + 90, target.z + 40);
    this.sun.target.position.copy(target);

    this.skyGroup.position.copy(cam.position);
    this.water.uniforms.uTime.value = t;
    this.water.uniforms.uCam.value.copy(cam.position);

    // Boat sails between docks
    const bp = this.boat.position;
    bp.lerpVectors(a.boat, b.boat, f);
    const moved = this.lastBoat.distanceTo(bp);
    if (moved > 0.01) this.boatHeading = Math.atan2(bp.x - this.lastBoat.x, bp.z - this.lastBoat.z);
    this.lastBoat.copy(bp);
    let dh = this.boatHeading - this.boat.rotation.y;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    this.boat.rotation.y += dh * (reduced ? 1 : Math.min(1, dt * 4));
    bp.y = Math.sin(t * 1.8) * 0.12;
    this.boat.rotation.z = Math.sin(t * 1.3) * 0.04;
    this.wakeMat.opacity += (Math.min(0.55, moved * 4) - this.wakeMat.opacity) * Math.min(1, dt * 5);

    for (const c of this.clouds) {
      c.position.x += dt * c.userData.speed;
      if (c.position.x > 320) c.position.x = -320;
    }
    for (const u of this.updaters) u(t, dt);

    this.placeLabels();
    this.renderer.render(this.scene, cam);
  };

  private placeLabels() {
    if (!this.labels.length) return;
    const v = this.tmp;
    const mobile = this.opts.mobile;
    this.labelAnchors.forEach((anchor, i) => {
      const el = this.labels[i];
      if (!el) return;
      v.copy(anchor);
      v.y += this.islandGroups[i].position.y;
      v.project(this.camera);
      const x = (v.x * 0.5 + 0.5) * this.w;
      const y = (-v.y * 0.5 + 0.5) * this.h;
      const onScreen = v.z < 1 && x > -80 && x < this.w + 80 && y > 110 && y < this.h + 40;
      const near = Math.abs(i - this.p);
      // On phones only the overview and the neighbouring islands show labels.
      const show = onScreen && this.intro > 0.8 && (this.p < 0.4 || (near < (mobile ? 1.6 : 2.6) && near > 0.35));
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      el.style.opacity = show ? '1' : '0';
      el.style.pointerEvents = show ? 'auto' : 'none';
    });
  }
}
