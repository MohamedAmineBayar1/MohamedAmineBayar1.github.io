import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { hashSeed } from './wobble';

type Tone = 'none' | 'light' | 'mid' | 'dark';
type Variant = 'bw' | 'color';
type Point = [number, number];
/** Inward offsets in px for the four corners: top-left, top-right, bottom-right, bottom-left. */
type Corners = [number, number, number, number];

const VariantContext = createContext<Variant>('bw');

export function VariantProvider({ variant, children }: { variant: Variant; children: ReactNode }) {
  return <VariantContext.Provider value={variant}>{children}</VariantContext.Provider>;
}

export function useVariant() {
  return useContext(VariantContext);
}

/** Layout size of an element (CSS transforms on it or its parents do not change it). */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<Point>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize([el.offsetWidth, el.offsetHeight]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Stable pseudo-random numbers in [0, 1) for one drawing. */
function randomFrom(seed: string) {
  let state = hashSeed(seed);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function toPath(points: Point[]) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

/** A closed polygon drawn by a slightly unsteady hand. */
function sketchPath(corners: Point[], seed: string, amplitude = 1.8, step = 28) {
  const random = randomFrom(seed);
  const points: Point[] = [];
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const count = Math.max(1, Math.round(length / step));
    for (let k = 0; k < count; k++) {
      const t = k / count;
      const offset = (random() * 2 - 1) * amplitude;
      points.push([
        x1 + (x2 - x1) * t - ((y2 - y1) / length) * offset,
        y1 + (y2 - y1) * t + ((x2 - x1) / length) * offset,
      ]);
    }
  });
  return toPath(points);
}

export function InkDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="8" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" />
        </filter>
        {(['light', 'mid', 'dark'] as const).map((tone, i) => (
          <pattern key={tone} id={`tone-${tone}`} width={7 - i} height={7 - i} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx={(7 - i) / 2} cy={(7 - i) / 2} r={0.8 + i * 0.45} fill="#111111" />
          </pattern>
        ))}
        {/* Screentone on its own paper, for drawings laid over speed lines. */}
        <pattern id="tone-art" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="#f4f1ea" />
          <circle cx="2.5" cy="2.5" r="1.2" fill="#111111" />
        </pattern>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M-2 2L2-2M0 7L7 0M5 9L9 5" stroke="#111111" strokeWidth=".8" />
        </pattern>
      </defs>
    </svg>
  );
}

export function InkPanel({
  seed,
  className = '',
  tone = 'none',
  fill,
  cut = [0, 0, 0, 0],
  lean = [0, 0, 0, 0],
  image,
  children,
}: {
  seed: string;
  className?: string;
  tone?: Tone;
  /** Flat colour, color edition only ('var(--ink)' also works in black and white). */
  fill?: string;
  /** Moves corners vertically, for slanted gutters. */
  cut?: Corners;
  /** Moves corners horizontally, for slanted gutters. */
  lean?: Corners;
  /** Close-up clipped to the panel shape; `view` is an SVG viewBox on the 896×1200 portrait. */
  image?: { src: string; view: string };
  children?: ReactNode;
}) {
  const [ref, [w, h]] = useSize<HTMLDivElement>();
  const variant = useVariant();
  const clipId = useId();
  const corners: Point[] = [
    [lean[0], cut[0]],
    [w - lean[1], cut[1]],
    [w - lean[2], h - cut[2]],
    [lean[3], h - cut[3]],
  ];
  const shape = sketchPath(corners, seed);
  const flat = fill && (variant === 'color' || fill === 'var(--ink)') ? fill : 'var(--paper)';

  return (
    <div ref={ref} className={`ink-panel ${className}`}>
      {w > 0 && (
        <svg aria-hidden="true" className="ink-panel-back" width={w} height={h}>
          <path d={shape} fill={flat} />
          {tone !== 'none' && <path d={shape} fill={`url(#tone-${tone})`} />}
          {image && (
            <>
              <clipPath id={clipId}>
                <path d={shape} />
              </clipPath>
              <g clipPath={`url(#${clipId})`}>
                <svg width={w} height={h} viewBox={image.view} preserveAspectRatio="xMidYMid slice">
                  <image href={image.src} width="896" height="1200" />
                </svg>
              </g>
            </>
          )}
          <g fill="none" stroke="var(--ink)" strokeLinejoin="round" filter="url(#rough)">
            <path d={shape} strokeWidth="3" />
            <path d={sketchPath(corners, `${seed}-sketch`, 2.6, 60)} strokeWidth="0.9" />
          </g>
        </svg>
      )}
      {children}
    </div>
  );
}

const TAIL_ANGLES = { right: 10, 'down-right': 62, down: 100, 'down-left': 118, left: 170, up: 262 };

function bubblePath(w: number, h: number, seed: string, tail: number | null, shout: boolean) {
  const random = randomFrom(seed);
  const [cx, cy, a, b] = [w / 2, h / 2, w / 2 - 2, h / 2 - 2];
  const points: Point[] = [];
  if (shout) {
    const steps = 44;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const r = i % 2 === 0 ? 1.04 + random() * 0.08 : 0.86 + random() * 0.04;
      points.push([cx + a * r * Math.cos(angle), cy + b * r * Math.sin(angle)]);
    }
    return toPath(points);
  }
  // A superellipse: rounder than a box, roomier than an oval.
  const at = (deg: number): Point => {
    const cos = Math.cos((deg * Math.PI) / 180);
    const sin = Math.sin((deg * Math.PI) / 180);
    return [cx + a * Math.sign(cos) * Math.abs(cos) ** 0.62, cy + b * Math.sign(sin) * Math.abs(sin) ** 0.62];
  };
  let tailDone = false;
  for (let deg = 0; deg < 360; deg += 5) {
    if (tail !== null && Math.abs(deg - tail) <= 9) {
      if (!tailDone) {
        const [x, y] = at(tail);
        const rad = (tail * Math.PI) / 180;
        points.push([x + Math.cos(rad) * 20, y + Math.sin(rad) * 20]);
        tailDone = true;
      }
      continue;
    }
    const [x, y] = at(deg);
    points.push([x + random() * 1.6 - 0.8, y + random() * 1.6 - 0.8]);
  }
  return toPath(points);
}

export function Bubble({
  tail = 'down',
  shout = false,
  className = '',
  children,
}: {
  tail?: keyof typeof TAIL_ANGLES | 'none';
  shout?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [ref, [w, h]] = useSize<HTMLDivElement>();
  const seed = useId();
  return (
    <div ref={ref} className={`ink-bubble ${shout ? 'ink-bubble-shout' : ''} ${className}`}>
      {w > 0 && (
        <svg aria-hidden="true" width={w} height={h}>
          <path
            d={bubblePath(w, h, seed, tail === 'none' ? null : TAIL_ANGLES[tail], shout)}
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="2.6"
            strokeLinejoin="round"
            filter="url(#rough)"
          />
        </svg>
      )}
      <span>{children}</span>
    </div>
  );
}

/** Manga focus lines (radial, around a clear centre) or motion streaks coming from the right. */
export function SpeedLines({
  className = '',
  radial = false,
  cx = 50,
  cy = 50,
  clear = 34,
  count = radial ? 110 : 34,
}: {
  className?: string;
  radial?: boolean;
  cx?: number;
  cy?: number;
  /** Radius (in % of the box) that stays free of lines. */
  clear?: number;
  count?: number;
}) {
  const random = randomFrom(`speed-${cx}-${cy}-${count}`);
  const wedges = Array.from({ length: count }, (_, i) => {
    if (!radial) {
      const y = ((i + random() * 0.8) / count) * 100;
      const length = 12 + random() * 55;
      const half = 0.2 + random() * 0.7;
      return toPath([[101, y - half], [100 - length, y], [101, y + half]]);
    }
    const angle = ((i + random() * 0.8) / count) * Math.PI * 2;
    const half = 0.003 + random() * 0.011;
    const inner = clear + random() * 20;
    const at = (r: number, offset: number): Point => [cx + r * Math.cos(angle + offset), cy + r * Math.sin(angle + offset)];
    return toPath([at(150, -half), at(inner, 0), at(150, half)]);
  });
  return (
    <svg className={`ink-speed ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={wedges.join('')} fill="currentColor" />
    </svg>
  );
}

export function Sfx({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`ink-sfx ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

export function Caption({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`ink-caption ${className}`}>{children}</div>;
}
