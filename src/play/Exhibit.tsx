import { useEffect, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import type { PlaceId } from './world';

const INK = '#17161d';
const line = { stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const ease = 'all .7s cubic-bezier(.4,0,.2,1)';

function Words({ x, y, children, size = 12, anchor = 'start', fill = INK, bold = false, show = true }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string; bold?: boolean; show?: boolean }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={bold ? 700 : 500} style={{ opacity: show ? 1 : 0, transition: 'opacity .5s' }}>
      {children}
    </text>
  );
}

/** Patients leave one mixed queue for the bed that fits their level. */
function Triage({ step }: { step: number }) {
  const people = [
    { level: '4', color: '#8fd14f', bed: 2 },
    { level: '1', color: '#ef3b2d', bed: 0 },
    { level: '3A', color: '#ffc400', bed: 1 },
  ];
  const order = [1, 2, 0]; // most urgent first
  const beds = ['Resuscitation', 'Treatment room', 'Fast track'];
  return (
    <>
      <Words x={18} y={22} bold>Waiting</Words>
      {beds.map((name, i) => (
        <g key={name}>
          <rect x={212} y={12 + i * 46} width={156} height={38} rx={7} fill="#fff" {...line} />
          <Words x={256} y={36 + i * 46}>{name}</Words>
        </g>
      ))}
      {people.map((p, i) => {
        const moved = step > order.indexOf(i);
        const x = moved ? 234 : 34 + i * 44;
        const y = moved ? 31 + p.bed * 46 : 76;
        return (
          <g key={p.level} style={{ transform: `translate(${x}px, ${y}px)`, transition: ease }}>
            <circle r={15} fill={p.color} {...line} />
            <Words x={0} y={4.5} anchor="middle" bold>{p.level}</Words>
          </g>
        );
      })}
      <Words x={18} y={122} show={step > 0}>Most urgent first</Words>
    </>
  );
}

/** A sensor drifts, the agent predicts, a person approves. */
function Engine({ step }: { step: number }) {
  return (
    <>
      <rect x={12} y={12} width={196} height={126} rx={7} fill="#fff" {...line} />
      <Words x={22} y={30} bold>Engine sensor</Words>
      <path
        d="M22 62 L40 58 L56 64 L72 57 L88 63 L104 60 L120 70 L136 72 L152 86 L168 96 L184 116 L198 126"
        fill="none" stroke="#0553f5" strokeWidth={3.5} strokeLinejoin="round" pathLength={1}
        style={{ strokeDasharray: 1, strokeDashoffset: step > 0 ? 0 : 1, transition: 'stroke-dashoffset 1.5s linear' }}
      />
      <g style={{ opacity: step > 1 ? 1 : 0, transition: 'opacity .5s' }}>
        <rect x={222} y={12} width={146} height={54} rx={7} fill="#ffd400" {...line} />
        <Words x={234} y={34} bold>Agent proposes:</Words>
        <Words x={234} y={52}>inspect this engine</Words>
      </g>
      <g style={{ opacity: step > 2 ? 1 : 0, transform: step > 2 ? 'none' : 'translateY(10px)', transition: ease }}>
        <rect x={222} y={84} width={146} height={54} rx={7} fill="#8fd14f" {...line} />
        <path d="M236 111l7 8 13-16" fill="none" {...line} strokeWidth={4} />
        <Words x={266} y={108} bold>Approved</Words>
        <Words x={266} y={125}>by a person</Words>
      </g>
    </>
  );
}

/** Each eligibility criterion gets a verdict, backed by words from the patient's file. */
function Criteria({ step }: { step: number }) {
  const rows = [
    { rule: 'Aged 18 or over', quote: '“54-year-old woman”', verdict: 'Met', color: '#8fd14f' },
    { rule: 'No prior surgery', quote: '“had surgery in 2019”', verdict: 'Not met', color: '#ff8f85' },
    { rule: 'Normal kidney test', quote: 'nothing in the file', verdict: 'Unknown', color: '#ffd400' },
  ];
  return rows.map((r, i) => (
    <g key={r.rule}>
      <rect x={12} y={10 + i * 45} width={356} height={38} rx={7} fill="#fff" {...line} />
      <Words x={24} y={26 + i * 45} bold>{r.rule}</Words>
      <Words x={24} y={41 + i * 45} size={11.5} fill="#4c5262" show={step > i}>{r.quote}</Words>
      <g style={{ opacity: step > i ? 1 : 0, transform: step > i ? 'none' : 'translateX(12px)', transition: ease }}>
        <rect x={286} y={17 + i * 45} width={72} height={24} rx={12} fill={r.color} {...line} strokeWidth={2} />
        <Words x={322} y={33.5 + i * 45} anchor="middle" bold>{r.verdict}</Words>
      </g>
    </g>
  ));
}

/** The bars of a chart lie down and become the rows of a table. */
function ChartToTable({ step }: { step: number }) {
  const bars = [
    { name: 'Mon', value: 40, color: '#0553f5' },
    { name: 'Tue', value: 70, color: '#ef3b2d' },
    { name: 'Wed', value: 55, color: '#17a398' },
  ];
  const table = step > 0;
  const moving = { transition: ease } as const;
  return (
    <>
      <path d="M96 18V128H286" fill="none" {...line} style={{ opacity: table ? 0 : 1, transition: 'opacity .5s' }} />
      <g style={{ opacity: table ? 1 : 0, transition: 'opacity .5s .3s' }}>
        <rect x={80} y={8} width={220} height={132} rx={7} fill="#fff" {...line} />
        <Words x={122} y={28} bold>Day</Words>
        <Words x={284} y={28} anchor="end" bold>Visitors</Words>
        {[36, 70, 104].map((y) => <path key={y} d={`M80 ${y}H300`} {...line} strokeWidth={1.8} />)}
      </g>
      {bars.map((b, i) => (
        <g key={b.name}>
          <rect
            fill={b.color} {...line} rx={3}
            style={{ ...moving, transitionDelay: `${i * 0.12}s`, x: table ? 94 : 116 + i * 56, y: table ? 45 + i * 34 : 128 - b.value * 1.4, width: table ? 16 : 36, height: table ? 16 : b.value * 1.4 }}
          />
          <g style={{ ...moving, transitionDelay: `${i * 0.12}s`, transform: table ? `translate(122px, ${58 + i * 34}px)` : `translate(${123 + i * 56}px, 143px)` }}>
            <Words x={0} y={0}>{b.name}</Words>
          </g>
          <Words x={284} y={58 + i * 34} anchor="end" show={step > 1}>{b.value}</Words>
        </g>
      ))}
    </>
  );
}

/** The road so far, lit up stop by stop. */
function Road({ step }: { step: number }) {
  const stops = [
    { year: '2020', what: 'ISET', color: '#8fb4ff' },
    { year: '2023', what: 'WeDo', color: '#ffb27d' },
    { year: '2024', what: 'ESPRIT', color: '#ffd400' },
    { year: '2026', what: 'AI intern', color: '#7fdccf' },
    { year: '2027', what: 'Your team?', color: '#c6ff3d' },
  ];
  return (
    <>
      <path d="M38 74H342" stroke="#cdd2de" strokeWidth={7} strokeLinecap="round" />
      <path d="M38 74H342" stroke={INK} strokeWidth={7} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, step / 4), transition: 'stroke-dashoffset .7s' }} />
      {stops.map((s, i) => (
        <g key={s.year}>
          <circle cx={38 + i * 76} cy={74} r={step >= i ? 15 : 9} fill={step >= i ? s.color : '#fff'} {...line} style={{ transition: ease }} />
          <Words x={38 + i * 76} y={42} anchor="middle" bold show={step >= i}>{s.year}</Words>
          <Words x={38 + i * 76} y={113} anchor="middle" show={step >= i}>{s.what}</Words>
        </g>
      ))}
    </>
  );
}

const SHOWS: Record<PlaceId, { Art: (p: { step: number }) => ReactNode; steps: number; every: number; alt: string; note: string }> = {
  er: { Art: Triage, steps: 3, every: 1000, alt: 'Three waiting patients go to the bed that fits their level, most urgent first.', note: 'How it works, simplified' },
  hangar: { Art: Engine, steps: 3, every: 1500, alt: 'An engine sensor drifts down, the agent proposes an inspection, and a person approves it.', note: 'How it works, simplified' },
  lab: { Art: Criteria, steps: 3, every: 1100, alt: 'Three trial criteria are judged met, not met and unknown, each with words from the patient file.', note: 'Invented example patient' },
  library: { Art: ChartToTable, steps: 2, every: 1300, alt: 'A bar chart turns into a data table with the same three values.', note: 'Example chart' },
  school: { Art: Road, steps: 4, every: 700, alt: 'Timeline: ISET in 2020, WeDo Consult in 2023, ESPRIT in 2024, AI internship in 2026, your team in 2027?', note: '' },
};

/** A small moving picture of what the project does. It plays once; visitors can replay it. */
export default function Exhibit({ id, reduced }: { id: PlaceId; reduced: boolean }) {
  const { Art, steps, every, alt, note } = SHOWS[id];
  const [step, setStep] = useState(reduced ? steps : 0);
  useEffect(() => {
    if (step >= steps) return;
    const timer = window.setTimeout(() => setStep(step + 1), step === 0 ? 900 : every);
    return () => window.clearTimeout(timer);
  }, [step, steps, every]);
  return (
    <figure className="mt-3">
      <svg viewBox="0 0 380 150" role="img" aria-label={alt} className="block w-full rounded-xl border-[2.5px] border-ink bg-[#e9f0ff]">
        <Art step={step} />
      </svg>
      <figcaption className="mt-1 flex min-h-8 items-center justify-between text-sm text-muted">
        {note}
        {!reduced && (
          <button type="button" disabled={step < steps} onClick={() => setStep(0)} className="ml-auto inline-flex min-h-8 cursor-pointer items-center gap-1.5 px-1 font-semibold text-words disabled:invisible">
            <RotateCcw className="h-4 w-4" aria-hidden /> Replay
          </button>
        )}
      </figcaption>
    </figure>
  );
}
