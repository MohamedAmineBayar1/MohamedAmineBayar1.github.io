import { BookOpen, FileText, FlaskConical, GraduationCap, HeartPulse, LogOut, Mail, Plane, type LucideIcon } from 'lucide-react';
import { PLACES, type Side } from './places';
import type { PlaceId } from './world';

export const LOOK: Record<PlaceId, { icon: LucideIcon; color: string }> = {
  er: { icon: HeartPulse, color: '#ff8f85' },
  school: { icon: GraduationCap, color: '#ffd400' },
  hangar: { icon: Plane, color: '#8fb4ff' },
  lab: { icon: FlaskConical, color: '#7fdccf' },
  library: { icon: BookOpen, color: '#ffb27d' },
};

/** Always on top: the way to the CV, to contact, and out of the game. */
export function TopBar({ onResume, onContact }: { onResume: () => void; onContact: () => void }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-2 p-2.5 sm:p-4 *:pointer-events-auto">
      <div className="panel hidden px-4 py-1.5 sm:block">
        <h1 className="text-2xl leading-tight">Amine Bayar</h1>
        <p className="-mt-0.5 text-sm">AI Engineer · playable beta</p>
      </div>
      <h1 className="sr-only sm:hidden">Amine Bayar, AI Engineer: playable portfolio, beta</h1>
      <nav aria-label="Shortcuts" className="flex flex-1 justify-between gap-2 sm:flex-none">
        <button type="button" className="btn bg-manga px-2.5 text-[0.95rem] text-white sm:px-4 sm:text-base" onClick={onResume}>
          <FileText className="hidden h-4 w-4 sm:block" aria-hidden /> View CV
        </button>
        <button type="button" className="btn bg-white px-2.5 text-[0.95rem] sm:px-4 sm:text-base" onClick={onContact}>
          <Mail className="hidden h-4 w-4 sm:block" aria-hidden /> Contact
        </button>
        <a className="btn bg-white px-2.5 text-[0.95rem] sm:px-4 sm:text-base" href="/">
          <LogOut className="hidden h-4 w-4 sm:block" aria-hidden /> Skip the game
        </a>
      </nav>
    </header>
  );
}

/** One badge per place. Clicking one walks there. */
export function Badges({ card, visited, onGo }: { card: Side | null; visited: ReadonlySet<PlaceId>; onGo: (id: PlaceId) => void }) {
  const spot = card === 'right' ? 'sm:left-[calc(50%-14.2rem)]' : card === 'left' ? 'sm:left-[calc(50%+14.2rem)]' : '';
  return (
    <nav aria-label="Places" className={`panel fixed bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-stretch gap-0.5 p-1.5 sm:bottom-5 sm:gap-1.5 ${spot}`}>
      {PLACES.map(({ id, name, badge }) => {
        const { icon: Icon, color } = LOOK[id];
        const done = visited.has(id);
        return (
          <button
            key={id}
            type="button"
            onClick={() => onGo(id)}
            title={`Walk to: ${name}`}
            aria-label={`${name}, ${done ? 'visited' : 'not visited yet'}. Go there`}
            className="flex w-16 cursor-pointer flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-sm font-semibold hover:bg-black/5 sm:w-20"
          >
            <span
              key={String(done)}
              className={`grid h-9 w-9 place-items-center rounded-full border-ink ${done ? 'stamp -rotate-6 border-[2.5px]' : 'border-2 border-dashed opacity-60'}`}
              style={done ? { background: color } : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            {badge}
          </button>
        );
      })}
    </nav>
  );
}
