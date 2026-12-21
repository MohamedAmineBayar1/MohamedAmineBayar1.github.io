import { useCallback, useEffect, useRef, useState } from 'react';
import EmailModal from '../components/EmailModal';
import ResumeModal from '../components/ResumeModal';
import { LangProvider } from '../i18n';
import Finale from './Finale';
import { Badges, TopBar } from './Hud';
import PlaceCard from './PlaceCard';
import { PLACES, cardSide, placeById } from './places';
import Town, { type TownHandle } from './Town';
import { useMusic } from './music';
import { useTheme } from '../useTheme';
import type { PlaceId } from './world';

const touch = matchMedia('(pointer: coarse)').matches;
const pageTitle = () => 'Play my portfolio · Amine Bayar';

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** The playable portfolio: walk around a small town where each building is a project. */
export default function PlayApp() {
  const [visited, setVisited] = useState<ReadonlySet<PlaceId>>(new Set());
  const [open, setOpen] = useState<PlaceId | null>(null);
  const [near, setNear] = useState<PlaceId | null>(null);
  const [walked, setWalked] = useState(false);
  const [finale, setFinale] = useState<'waiting' | 'shown' | 'done'>('waiting');
  const [popup, setPopup] = useState<'cv' | 'email' | null>(null);
  const reduced = useReducedMotion();
  const { theme, toggle: toggleNight } = useTheme();
  const night = theme === 'dark';
  const music = useMusic(night);
  const town = useRef<TownHandle>(null);
  const bubble = useRef<HTMLDivElement>(null);

  const closePopup = useCallback(() => setPopup(null), []);
  const showCv = useCallback(() => setPopup('cv'), []);
  const showEmail = useCallback(() => setPopup('email'), []);

  const enter = (id: PlaceId) => {
    setOpen(id);
    setVisited((v) => new Set(v).add(id));
  };
  const leave = useCallback(() => setOpen(null), []);

  // The celebration waits until the last card is closed.
  useEffect(() => {
    if (!open && finale === 'waiting' && visited.size === PLACES.length) setFinale('shown');
  }, [open, finale, visited]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || popup) return;
      if (open) leave();
      else if (finale === 'shown') setFinale('done');
    };
    // Capture: runs before a popup's own Escape handler, while we still know it is open.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [popup, open, finale, leave]);

  const busy = open !== null || finale === 'shown' || popup !== null;
  const side = open ? cardSide(open) : null;
  const hint = !walked ? 'hello' : near && !busy ? 'door' : null;

  return (
    <LangProvider fixedLang="en" title={pageTitle}>
      <div className="play fixed inset-0 overflow-hidden bg-[#a7cf5b] font-play text-words">
        <TopBar onResume={showCv} onContact={showEmail} music={music.on} onMusic={music.toggle} night={night} onNight={toggleNight} />
        <main>
          <Town
            ref={town}
            bubble={bubble}
            paused={busy}
            card={side}
            reduced={reduced}
            night={night}
            visited={visited}
            onNear={setNear}
            onEnter={enter}
            onWalk={() => {
              setWalked(true);
              leave();
            }}
          />
          <div ref={bubble} className={`pointer-events-none absolute left-0 top-0 w-max max-w-[17rem] ${hint && !busy ? '' : 'invisible'}`}>
            <div className="rounded-2xl border-[3px] border-ink bg-sheet px-4 py-2.5 text-center leading-snug">
              {hint === 'door' && near ? (
                <p className="font-semibold">{touch ? 'Tap the building to enter' : 'Press the up arrow to enter'}: {placeById(near).name}</p>
              ) : (
                <>
                  <p className="font-manga text-2xl leading-tight">Hi, I'm Amine!</p>
                  <p>Each building is something I built. {touch ? 'Tap one to go inside.' : 'Click one, or walk with the arrow keys.'}</p>
                </>
              )}
            </div>
            <svg viewBox="0 0 24 16" className="mx-auto -mt-[3px] block h-4 w-6" aria-hidden>
              <path d="M2 0L12 14L22 0" fill="var(--color-sheet)" stroke="#17161d" strokeWidth="3" />
            </svg>
          </div>
          <Badges card={side} visited={visited} onGo={(id) => town.current?.goTo(id)} />
          {open && <PlaceCard id={open} onClose={leave} />}
          {finale === 'shown' && !open && <Finale onResume={showCv} onContact={showEmail} onClose={() => setFinale('done')} />}
        </main>
        <ResumeModal isOpen={popup === 'cv'} onClose={closePopup} />
        <EmailModal isOpen={popup === 'email'} onClose={closePopup} />
      </div>
    </LangProvider>
  );
}
