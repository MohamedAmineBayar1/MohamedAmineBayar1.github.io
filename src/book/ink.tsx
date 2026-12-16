import { useEffect, useRef, useState, type ReactNode } from 'react';
import { hashSeed, wobblyRectPath } from './wobble';

type Tone = 'none' | 'light' | 'mid' | 'dark';
export function InkDefs() {
  return <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}><defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="2"/></filter>
    {(['light', 'mid', 'dark'] as const).map((tone, i) => <pattern key={tone} id={`tone-${tone}`} width={8 - i * 1.5} height={8 - i * 1.5} patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r={0.7 + i * 0.45} fill="#111111"/></pattern>)}
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 7L7 0M5 9L9 5" stroke="#111111" strokeWidth=".8"/></pattern>
  </defs></svg>;
}
export function InkPanel({ seed, className = '', tone = 'none', fill, children }: { seed: string; className?: string; tone?: Tone; fill?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null); const [size, setSize] = useState([300, 150]);
  useEffect(() => { const el = ref.current; if (!el) return; const obs = new ResizeObserver(([entry]) => setSize([entry.contentRect.width, entry.contentRect.height])); obs.observe(el); return () => obs.disconnect(); }, []);
  const [w, h] = size; const path = wobblyRectPath(w, h, hashSeed(seed), 2.2, 19);
  const colorEdition = ref.current?.closest('.book')?.getAttribute('data-variant') === 'color';
  const fillValue = fill && colorEdition ? fill : (tone === 'none' ? 'var(--paper)' : `url(#tone-${tone})`);
  return <div ref={ref} className={`ink-panel ${className}`}><svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none"><path d={path} fill={fillValue} stroke="currentColor" strokeWidth="3" filter="url(#rough)"/></svg>{children}</div>;
}
export function Bubble({ tail = 'down', shout = false, children }: { tail?: 'left' | 'right' | 'down'; shout?: boolean; children: ReactNode }) {
  const path = shout ? 'M160 5 L181 23 207 14 213 39 239 43 228 66 247 84 224 98 229 125 202 124 189 147 166 131 143 147 132 123 105 126 109 99 86 84 106 65 98 40 125 38 136 14 158 26Z' : 'M28 48 C31 20 76 11 126 13 C181 10 224 25 229 52 C235 79 192 94 146 93 C111 94 90 90 72 88 L48 111 L55 83 C35 76 25 65 28 48Z';
  return <div className="ink-bubble"><svg viewBox="0 0 250 150" preserveAspectRatio="none" aria-hidden="true"><path d={path} fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" filter="url(#rough)"/>{tail !== 'down' && <path d={tail === 'left' ? 'M52 82L20 111L69 91' : 'M195 82L231 111L181 91'} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5"/>}</svg><span className={shout ? '' : 'font-hand'}>{children}</span></div>;
}
export function SpeedLines({ className = '', radial = false }: { className?: string; radial?: boolean }) {
  const lines = Array.from({ length: 18 }, (_, i) => { const y = 8 + i * 5; return radial ? `M50 50 L${i * 8} ${y}` : `M${i * 7} ${y} L${i * 7 + 30} ${y - 4}`; });
  return <svg className={`ink-speed ${className}`} viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">{lines.map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={i % 4 === 0 ? 1.5 : .65} opacity=".7"/> )}</svg>;
}
export function Sfx({ children, className = '' }: { children: ReactNode; className?: string }) { return <span className={`ink-sfx ${className}`}>{children}</span>; }
export function Caption({ children }: { children: ReactNode }) { return <div className="ink-caption">{children}</div>; }
