import { Bubble, Caption, InkDefs, InkPanel, Sfx, SpeedLines } from './ink';
import './book.css';

export type Variant = 'bw' | 'color';

export default function BookApp({ variant }: { variant: Variant }) {
  const kit = location.hash === '#kit';
  return <div className="book" data-variant={variant}>
    {kit ? <main className="ink-kit font-hand"><InkDefs/><h1 style={{ fontFamily: 'Bangers', fontSize: '3rem' }}>Ink kit · {variant}</h1><div className="ink-grid">
      {(['none', 'light', 'mid', 'dark'] as const).map(tone => <InkPanel key={tone} seed={`gallery-${tone}`} tone={tone}><strong>{tone === 'none' ? 'OPEN PANEL' : `${tone.toUpperCase()} SCREENTONE`}</strong><p>Hand inked borders with paper grain.</p></InkPanel>)}
      <InkPanel seed="accent-red" fill="var(--accent-1)"><strong>CEL RED</strong><Caption>Flat printed color</Caption></InkPanel>
      <InkPanel seed="accent-yellow" fill="var(--accent-2)"><strong>CEL YELLOW</strong></InkPanel>
      <InkPanel seed="accent-blue" fill="var(--accent-3)"><strong>CEL BLUE</strong></InkPanel>
      <InkPanel seed="bubble"><Bubble>Let's go on an adventure!</Bubble></InkPanel>
      <InkPanel seed="shout"><Bubble shout>WHAM!</Bubble></InkPanel>
      <InkPanel seed="lines"><SpeedLines radial/><Sfx>POW!</Sfx></InkPanel>
      <InkPanel seed="caption"><Caption>Meanwhile, at the next page…</Caption></InkPanel>
    </div></main> : <main />}
  </div>;
}
