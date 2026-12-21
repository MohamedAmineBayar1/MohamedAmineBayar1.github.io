/**
 * The 60-second ER shift: a pure, seeded simulation, so the visitor and the scoring rule face
 * exactly the same patients. It is a teaching toy, not the LangGraph system from the internship.
 */

export const LEVELS = ['1', '2', '3A', '3B', '4', '5'] as const;
export type Level = (typeof LEVELS)[number];

interface LevelInfo {
  label: string;
  /** Points for being seen on time. */
  points: number;
  /** Longest acceptable wait, ms. */
  target: number;
  /** Time in a bed, ms. */
  care: number;
  /** Share of arrivals. */
  share: number;
}
export const INFO: Record<Level, LevelInfo> = {
  '1': { label: 'Life-threatening', points: 100, target: 5000, care: 13000, share: 0.08 },
  '2': { label: 'Very urgent', points: 70, target: 8000, care: 12000, share: 0.17 },
  '3A': { label: 'Urgent, fragile', points: 50, target: 12000, care: 11000, share: 0.2 },
  '3B': { label: 'Urgent', points: 35, target: 16000, care: 10000, share: 0.2 },
  '4': { label: 'Less urgent', points: 20, target: 22000, care: 9000, share: 0.2 },
  '5': { label: 'Not urgent', points: 10, target: 28000, care: 8000, share: 0.15 },
};

export interface Patient {
  id: number;
  level: Level;
  arriveAt: number;
}
export type BedKind = 'resus' | 'box' | 'fast';
export const BEDS: { name: string; kind: BedKind; accepts: string }[] = [
  { name: 'Resuscitation', kind: 'resus', accepts: 'Any level' },
  { name: 'Box A', kind: 'box', accepts: 'Levels 2 to 5' },
  { name: 'Box B', kind: 'box', accepts: 'Levels 2 to 5' },
  { name: 'Fast track', kind: 'fast', accepts: 'Levels 4 and 5' },
];

export const SHIFT_MS = 60_000;
const LAST_ARRIVAL = 52_000;
const PATIENTS = 26;

export interface Shift {
  now: number;
  patients: Patient[];
  /** When each patient got a bed, by patient id. */
  seenAt: Record<number, number>;
  beds: ({ patientId: number; until: number } | null)[];
}

/** Small seeded random generator (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeShift(seed: number): Patient[] {
  const rand = rng(seed);
  const levels = Array.from({ length: PATIENTS }, (): Level => {
    let r = rand();
    return LEVELS.find((l) => (r -= INFO[l].share) < 0) ?? '5';
  });
  // Every shift has a life-threatening case once the visitor has found their feet.
  if (!levels.slice(6).includes('1')) levels[6 + Math.floor(rand() * 14)] = '1';
  if (levels[0] === '1') levels[0] = '4';
  return levels.map((level, id) => ({
    id,
    level,
    arriveAt: id === 0 ? 0 : Math.round(((id + rand() * 0.9 - 0.45) / (PATIENTS - 1)) * LAST_ARRIVAL),
  }));
}

export const start = (patients: Patient[]): Shift => ({ now: 0, patients, seenAt: {}, beds: BEDS.map(() => null) });

export const isOver = (s: Shift) => s.now >= SHIFT_MS;

export const canTreat = (level: Level, kind: BedKind) =>
  kind === 'resus' || (kind === 'box' ? level !== '1' : level === '4' || level === '5');

export const waiting = (s: Shift) => s.patients.filter((p) => p.arriveAt <= s.now && s.seenAt[p.id] === undefined);

export function advance(s: Shift, ms: number): Shift {
  const now = Math.min(SHIFT_MS, s.now + ms);
  return { ...s, now, beds: s.beds.map((b) => (b && b.until <= now ? null : b)) };
}

/** Puts a waiting patient in a bed. Returns the same shift when the move is not allowed. */
export function assign(s: Shift, patientId: number, bed: number): Shift {
  const patient = waiting(s).find((p) => p.id === patientId);
  if (!patient || isOver(s) || s.beds[bed] !== null || !canTreat(patient.level, BEDS[bed].kind)) return s;
  return {
    ...s,
    seenAt: { ...s.seenAt, [patientId]: s.now },
    beds: s.beds.map((b, i) => (i === bed ? { patientId, until: s.now + INFO[patient.level].care } : b)),
  };
}

/** Urgency, growing as the patient's wait approaches the target for their level. */
export const priority = (s: Shift, p: Patient) => INFO[p.level].points * (1 + (s.now - p.arriveAt) / INFO[p.level].target);

/** The rule's next move: the highest priority first, in the least specialised bed that can take them. */
export function pickNext(s: Shift): { patientId: number; bed: number } | null {
  const order = [3, 1, 2, 0];
  for (const p of waiting(s).sort((a, b) => priority(s, b) - priority(s, a))) {
    const bed = order.find(
      (i) => s.beds[i] === null && canTreat(p.level, BEDS[i].kind) && (BEDS[i].kind !== 'resus' || p.level === '1' || p.level === '2'),
    );
    if (bed !== undefined) return { patientId: p.id, bed };
  }
  return null;
}

/** The rule makes one decision a second, about as fast as a quick human. */
export const RULE_EVERY_MS = 1000;
export function ruleStep(s: Shift): Shift {
  const next = advance(s, RULE_EVERY_MS);
  const move = pickNext(next);
  return move ? assign(next, move.patientId, move.bed) : next;
}
export function playRule(patients: Patient[]): Shift {
  let s = start(patients);
  while (!isOver(s)) s = ruleStep(s);
  return s;
}

export interface Result {
  points: number;
  seen: number;
  total: number;
  /** Levels 1 and 2 seen within their target. */
  criticalOnTime: number;
  criticalTotal: number;
  /** Average wait in seconds over everyone who arrived, still waiting included. */
  avgWait: number;
}

/** Full points on time, half when late, none for patients nobody saw. */
export function result(s: Shift): Result {
  const arrived = s.patients.filter((p) => p.arriveAt <= s.now);
  const r: Result = { points: 0, seen: 0, total: arrived.length, criticalOnTime: 0, criticalTotal: 0, avgWait: 0 };
  let waitSum = 0;
  for (const p of arrived) {
    const seenAt = s.seenAt[p.id];
    const wait = (seenAt ?? s.now) - p.arriveAt;
    const onTime = seenAt !== undefined && wait <= INFO[p.level].target;
    const critical = p.level === '1' || p.level === '2';
    waitSum += wait;
    if (critical) r.criticalTotal++;
    if (critical && onTime) r.criticalOnTime++;
    if (seenAt === undefined) continue;
    r.seen++;
    r.points += onTime ? INFO[p.level].points : INFO[p.level].points / 2;
  }
  r.points = Math.round(r.points);
  r.avgWait = arrived.length ? waitSum / arrived.length / 1000 : 0;
  return r;
}
