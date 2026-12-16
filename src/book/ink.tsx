import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { hashSeed, wobblyRectPath } from './wobble';

type Tone = 'none' | 'light' | 'mid' | 'dark';
type Variant = 'bw' | 'color';
const VariantContext = createContext<Variant>('bw');
export function VariantProvider({ variant, children }: { variant: Variant; children: ReactNode }) { return <VariantContext.Provider value={variant}>{children}</VariantContext.Provider>; }
export function useVariant() { return useContext(VariantContext); }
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
  const variant = useVariant();
  const colorEdition = variant === 'color';
  const fillValue = fill && colorEdition ? fill : (tone === 'none' ? 'var(--paper)' : `url(#tone-${tone})`);
  return <div ref={ref} className={`ink-panel ${className}`}><svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none"><path d={path} fill={fillValue} stroke="currentColor" strokeWidth="3" filter="url(#rough)"/></svg>{children}</div>;
}
export function Bubble({ tail = 'down', shout = false, children }: { tail?: 'left' | 'right' | 'down'; shout?: boolean; children: ReactNode }) {
  const path = shout ? 'M125 4 L145 22 169 10 179 32 205 28 207 53 234 62 218 84 241 104 216 119 222 144 194 143 181 166 158 151 136 169 122 146 95 153 94 127 68 116 83 94 61 75 83 58 76 32 103 35Z' : 'M28 48 C31 20 76 11 126 13 C181 10 224 25 229 52 C235 79 192 94 146 93 C111 94 90 90 72 88 L48 111 L55 83 C35 76 25 65 28 48Z';
  return <div className="ink-bubble"><svg viewBox="0 0 250 150" preserveAspectRatio="none" aria-hidden="true"><path d={path} fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" filter="url(#rough)"/>{tail !== 'down' && <path d={tail === 'left' ? 'M52 82L20 111L69 91' : 'M195 82L231 111L181 91'} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5"/>}</svg><span className={shout ? '' : 'font-hand'}>{children}</span></div>;
}
export function SpeedLines({ className = '', radial = false }: { className?: string; radial?: boolean }) {
  const lines = Array.from({ length: 40 }, (_, i) => { const t = i / 39; const y = 4 + t * 92; return radial ? `M${(t * 150).toFixed(1)} 0 Q75 50 75 100` : `M0 ${y} Q75 ${50 + (y - 50) * .2} 150 ${y}`; });
  return <svg className={`ink-speed ${className}`} viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true">{lines.map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={i % 5 === 0 ? 2 : .9} opacity=".75"/> )}</svg>;
}
export function Sfx({ children, className = '' }: { children: ReactNode; className?: string }) { return <span className={`ink-sfx ${className}`}>{children}</span>; }
export function Caption({ children }: { children: ReactNode }) { return <div className="ink-caption">{children}</div>; }
