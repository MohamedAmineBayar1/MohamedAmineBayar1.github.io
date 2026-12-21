import { useEffect, useRef, useState } from 'react';
import { ProjectLinks } from '../PlaceCard';
import { placeById } from '../places';
import { BEDS, INFO, SHIFT_MS, advance, assign, canTreat, isOver, makeShift, playRule, result, ruleStep, start, waiting, type Level, type Patient, type Result, type Shift as ShiftState } from './engine';

type Phase = 'intro' | 'you' | 'rule' | 'result';

const COLOR: Record<Level, string> = { '1': '#ef3b2d', '2': '#ff8a1f', '3A': '#ffc400', '3B': '#ffe45c', '4': '#8fd14f', '5': '#7fb6ff' };
const TICK = 100;

/** A patient's face; it gets worse as the wait passes the target. */
function Face({ level, mood }: { level: Level; mood: number }) {
  const mouth = mood < 0.5 && level !== '1' && level !== '2' ? 'M13 27q7 5 14 0' : mood < 1 ? 'M13 28h14' : 'M13 30q7 -6 14 0';
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
      <circle cx="20" cy="20" r="17" fill={COLOR[level]} stroke="#17161d" strokeWidth="3" />
      {mood < 1 ? <path d="M14 15v3M26 15v3" stroke="#17161d" strokeWidth="3.4" strokeLinecap="round" /> : <path d="M11 14l5 3-5 2M29 14l-5 3 5 2" fill="none" stroke="#17161d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
      <path d={mouth} fill="none" stroke="#17161d" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Board({ shift, picked, onPick, onBed, auto }: { shift: ShiftState; picked: number | null; onPick: (id: number) => void; onBed: (bed: number) => void; auto: boolean }) {
  const queue = waiting(shift);
  const patient = queue.find((p) => p.id === picked);
  return (
    <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[1.25fr_1fr] md:grid-rows-1 md:gap-5">
      <section className="flex min-h-0 flex-col" aria-label="Waiting room">
        <h3 className="text-2xl">Waiting room</h3>
        <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto p-1 pb-2 lg:grid-cols-3">
          {queue.map((p) => {
            const mood = (shift.now - p.arriveAt) / INFO[p.level].target;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  data-patient
                  disabled={auto}
                  onClick={() => onPick(p.id)}
                  aria-pressed={picked === p.id}
                  aria-label={`Level ${p.level}, ${INFO[p.level].label}${mood > 1 ? ', waiting too long' : ''}`}
                  className={`w-full cursor-pointer rounded-xl border-[2.5px] border-ink p-2 text-left disabled:cursor-default ${picked === p.id ? 'bg-sticker shadow-[3px_3px_0_var(--color-ink)]' : 'bg-white'}`}
                >
                  <span className="flex items-center gap-2">
                    <Face level={p.level} mood={mood} />
                    <span className="leading-tight">
                      <span className="block font-manga text-xl leading-none">Level {p.level}</span>
                      <span className="text-sm">{INFO[p.level].label}</span>
                    </span>
                  </span>
                  <span className="mt-1.5 block h-2 overflow-hidden rounded-full border border-ink bg-white">
                    <span className="block h-full" style={{ width: `${Math.min(100, mood * 100)}%`, background: mood > 1 ? '#ef3b2d' : '#17161d' }} />
                  </span>
                </button>
              </li>
            );
          })}
          {!queue.length && <li className="col-span-full py-4 text-muted">Nobody waiting right now.</li>}
        </ul>
      </section>
      <section aria-label="Beds">
        <h3 className="text-2xl">Beds</h3>
        <ul className="grid grid-cols-2 gap-2 p-1">
          {BEDS.map((bed, i) => {
            const busy = shift.beds[i];
            const inBed = busy && shift.patients.find((p) => p.id === busy.patientId)!;
            const open = !auto && !busy && !!patient && canTreat(patient.level, bed.kind);
            return (
              <li key={bed.name}>
                <button
                  type="button"
                  data-bed={open ? '' : undefined}
                  disabled={!open}
                  onClick={() => onBed(i)}
                  className={`relative h-24 w-full overflow-hidden rounded-xl border-[2.5px] border-ink p-2 text-left md:h-32 ${open ? 'cursor-pointer bg-lime shadow-[3px_3px_0_var(--color-ink)]' : busy ? 'bg-[#e6ebf5]' : 'border-dashed bg-white'}`}
                >
                  <span className="block font-manga text-xl leading-none">{bed.name}</span>
                  {inBed ? (
                    <span className="mt-1.5 flex items-center gap-2 text-sm">
                      <Face level={inBed.level} mood={0} />
                      <span>Level {inBed.level}<br />{Math.ceil((busy.until - shift.now) / 1000)} s left</span>
                    </span>
                  ) : <span className="mt-1 block text-sm">{open ? 'Tap to admit' : bed.accepts}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Results({ you, rule, onAgain, onLeave }: { you: Result; rule: Result; onAgain: () => void; onLeave: () => void }) {
  const project = placeById('er').project!;
  const rows: [string, (r: Result) => string][] = [
    ['Points', (r) => String(r.points)],
    ['Critical patients seen on time', (r) => `${r.criticalOnTime} of ${r.criticalTotal}`],
    ['Patients given a bed', (r) => `${r.seen} of ${r.total}`],
    ['Average wait', (r) => `${r.avgWait.toFixed(1)} s`],
  ];
  return (
    <div className="mx-auto w-full max-w-3xl overflow-y-auto p-1 pb-4">
      <h2 className="text-4xl leading-tight sm:text-5xl">
        {you.points > rule.points ? 'You beat the rule!' : you.points === rule.points ? "It's a tie!" : 'The rule wins this one.'}
      </h2>
      <table className="mt-4 w-full text-left text-[1.05rem]">
        <thead>
          <tr className="border-b-[3px] border-ink">
            <th scope="col"><span className="sr-only">Measure</span></th>
            <th scope="col" className="w-24 py-1.5 font-semibold sm:w-32">You</th>
            <th scope="col" className="w-24 py-1.5 font-semibold sm:w-32">The rule</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b-2 border-ink/10">
              <th scope="row" className="py-2 pr-3 font-normal">{label}</th>
              <td className="font-manga text-2xl">{value(you)}</td>
              <td className="font-manga text-2xl">{value(rule)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 rounded-xl border-[2.5px] border-ink bg-[#eaf1ff] p-4">
        <h3 className="text-2xl">The real system</h3>
        <p className="mt-1 leading-relaxed">
          What you just played is a simplified demo: a short scoring rule in your browser. My internship project uses LangGraph agents, tested on 15 simulated scenarios with 30 paired runs each. Its results:
        </p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          {project.metrics.map((m) => (
            <div key={m.label} className="flex flex-col">
              <dt className="order-2 leading-snug">{m.label}</dt>
              <dd className="font-manga text-3xl leading-tight text-cobalt">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn bg-sticker" onClick={onAgain}>Play again</button>
        <button type="button" className="btn bg-white" onClick={onLeave}>Back to town</button>
        <ProjectLinks project={project} />
      </div>
    </div>
  );
}

const newSeed = () => Math.floor(Math.random() * 1e9);

/** The 60-second challenge: the visitor first, then the rule on the same patients. */
export default function Shift({ paused, reduced, onLeave }: { paused: boolean; reduced: boolean; onLeave: () => void }) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [patients, setPatients] = useState<Patient[]>(() => makeShift(newSeed()));
  const [shift, setShift] = useState<ShiftState>(() => start(patients));
  const [picked, setPicked] = useState<number | null>(null);
  const [yours, setYours] = useState<Result | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // The visitor's clock. It stops while the tab is hidden or a popup is open.
  useEffect(() => {
    if (phase !== 'you' || paused) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const ms = Math.min(250, now - last);
      last = now;
      if (!document.hidden) setShift((s) => advance(s, ms));
    }, TICK);
    return () => window.clearInterval(timer);
  }, [phase, paused]);

  // The rule's turn, six times faster.
  useEffect(() => {
    if (phase !== 'rule' || paused) return;
    const timer = window.setInterval(() => setShift((s) => (isOver(s) ? s : ruleStep(s))), 1000 / 6);
    return () => window.clearInterval(timer);
  }, [phase, paused]);

  useEffect(() => {
    if (!isOver(shift)) return;
    if (phase === 'you') {
      setYours(result(shift));
      setPicked(null);
      setShift(start(patients));
      setPhase(reduced ? 'result' : 'rule');
    } else if (phase === 'rule') setPhase('result');
  }, [shift, phase, patients, reduced]);

  useEffect(() => {
    root.current?.focus();
  }, [phase]);

  const begin = () => {
    const next = makeShift(newSeed());
    setPatients(next);
    setShift(start(next));
    setPicked(null);
    setPhase('you');
  };

  /** After a keyboard choice, move focus to the next thing to choose. */
  const focusNext = (selector: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus());

  const playing = phase === 'you' || phase === 'rule';
  const left = Math.ceil((SHIFT_MS - shift.now) / 1000);

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-label="Emergency room challenge"
      className="fixed inset-0 z-30 flex flex-col bg-[#fffaf0] px-3 pb-3 pt-[4.25rem] outline-none sm:px-6 sm:pb-6 sm:pt-24"
    >
      {phase === 'intro' && (
        <div className="m-auto w-full max-w-2xl overflow-y-auto p-1">
          <h2 className="text-5xl leading-none sm:text-6xl">You run the ER</h2>
          <p className="mt-3 text-lg leading-relaxed">
            60 seconds, 4 beds, too many patients. Tap a patient, then tap a green bed. A patient seen on time earns full points; a late one earns half.
          </p>
          <ul className="mt-4 space-y-2 text-lg leading-snug">
            <li><b>Level 1 is the most urgent.</b> Level 5 can wait.</li>
            <li><b>Level 1</b> can only go to Resuscitation.</li>
            <li><b>Fast track</b> only takes levels 4 and 5.</li>
          </ul>
          <p className="mt-4 leading-relaxed text-muted">
            Then a small scoring rule plays the same patients. It is a simplified demo of the idea behind my internship project.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn bg-sticker px-6 text-lg" onClick={begin}>Start the shift</button>
            <button type="button" className="btn bg-white" onClick={onLeave}>Back to town</button>
          </div>
        </div>
      )}
      {playing && (
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col">
          <div className="mb-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 sm:gap-x-5">
            <h2 className="text-2xl leading-none sm:text-4xl">{phase === 'you' ? 'Your shift' : "The rule's turn, 6× faster"}</h2>
            <p className="font-manga text-2xl leading-none text-manga sm:text-3xl" role="timer">{left} s</p>
            <p className="font-manga text-2xl leading-none text-cobalt sm:text-3xl">{result(shift).points} pts</p>
            {phase === 'rule' && yours && <p className="font-semibold">You scored {yours.points}</p>}
            <button type="button" className="btn ml-auto bg-white" onClick={phase === 'you' ? onLeave : () => setPhase('result')}>
              {phase === 'you' ? 'Leave' : 'Skip to the result'}
            </button>
          </div>
          <Board
            shift={shift}
            picked={picked}
            auto={phase === 'rule'}
            onPick={(id) => {
              setPicked(id === picked ? null : id);
              if (root.current?.querySelector('[data-patient]:focus-visible')) focusNext('[data-bed]');
            }}
            onBed={(bed) => {
              const keyboard = root.current?.querySelector('[data-bed]:focus-visible');
              if (picked !== null) setShift((s) => assign(s, picked, bed));
              setPicked(null);
              if (keyboard) focusNext('[data-patient]');
            }}
          />
        </div>
      )}
      {phase === 'result' && yours && <Results you={yours} rule={result(playRule(patients))} onAgain={begin} onLeave={onLeave} />}
    </div>
  );
}
