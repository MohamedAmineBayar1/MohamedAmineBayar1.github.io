import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import EmailModal from '../components/EmailModal';
import ResumeModal from '../components/ResumeModal';
import { LangProvider } from '../i18n';
import Finale from './Finale';
import { Badges, TopBar } from './Hud';
import PlaceCard from './PlaceCard';
import { PLACES, cardSide, placeById } from './places';
import TourCard from './TourCard';
import { ORANGES } from './surprises';
import { STOP_MS, TOUR } from './tour';
import { startTracking, track } from './track';
import Confetti from './Confetti';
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

  const [tour, setTour] = useState<{ index: number; leg: number; arrived: boolean; paused: boolean } | null>(null);
  const legs = useRef(0);
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const [orange, setOrange] = useState<number | null>(null);
  const [byCat, setByCat] = useState(false);
  const [petted, setPetted] = useState(false);

  useEffect(() => startTracking(), []);

  const closePopup = useCallback(() => setPopup(null), []);
  const showCv = useCallback(() => {
    setPopup('cv');
    track('cv', 'opened the CV');
  }, []);
  const showEmail = useCallback(() => {
    setPopup('email');
    track('contact', 'opened contact');
  }, []);

  const enter = (id: PlaceId) => {
    setVisited((v) => new Set(v).add(id));
    if (tour) {
      if (id === TOUR[tour.index].id) setTour({ ...tour, arrived: true });
      return;
    }
    setOpen(id);
    setOrange(null);
    track(`visit-${id}`, `visited the ${placeById(id).name}`);
  };

  const goToStop = (index: number) => {
    legs.current += 1;
    setTour({ index, leg: legs.current, arrived: false, paused: false });
  };
  // Set off once the new stop is on screen: with reduced motion the character arrives at once.
  const leg = tour?.leg;
  const stop = tour && TOUR[tour.index].id;
  useEffect(() => {
    if (leg && stop) town.current?.tourTo(stop);
  }, [leg, stop]);

  const startTour = () => {
    setWalked(true);
    setOpen(null);
    setOrange(null);
    setFinale('waiting');
    track('tour', 'started the tour');
    goToStop(0);
  };
  const endTour = () => {
    town.current?.stop();
    setTour(null);
  };

  // Each stop stays up for a few seconds; the clock waits during a pause or a popup.
  useEffect(() => {
    if (!tour?.arrived || tour.paused || popup) return;
    const timer = window.setTimeout(() => {
      if (tour.index + 1 < TOUR.length) goToStop(tour.index + 1);
      else {
        setTour(null);
        track('tour-end', 'finished the tour');
      }
    }, STOP_MS);
    return () => window.clearTimeout(timer);
  }, [tour, popup]);
  const leave = useCallback(() => setOpen(null), []);

  // The celebration waits until the last card is closed.
  useEffect(() => {
    if (open || tour || finale !== 'waiting' || visited.size < PLACES.length) return;
    setFinale('shown');
    track('finale', 'saw every building');
  }, [open, tour, finale, visited]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || popup) return;
      if (open) leave();
      else if (tour) endTour();
      else if (orange !== null) setOrange(null);
      else if (finale === 'shown') setFinale('done');
    };
    // Capture: runs before a popup's own Escape handler, while we still know it is open.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [popup, open, finale, leave, tour, orange]);

  const busy = open !== null || finale === 'shown' || popup !== null;
  const side = open ? cardSide(open) : null;
  const treat = orange === null ? null : ORANGES[orange];
  const hint = !walked ? 'hello' : tour || busy ? null : near ? 'door' : byCat ? 'cat' : null;

  return (
    <LangProvider fixedLang="en" title={pageTitle}>
      <div className="play fixed inset-0 overflow-hidden bg-[#a7cf5b] font-play text-words">
        <TopBar onResume={showCv} onContact={showEmail} music={music.on} onMusic={music.toggle} night={night} onNight={toggleNight} onTour={startTour} />
        <main>
          <Town
            ref={town}
            bubble={bubble}
            paused={busy}
            card={tour ? 'bottom' : side}
            reduced={reduced}
            night={night}
            visited={visited}
            onNear={setNear}
            onEnter={enter}
            found={found}
            onOrange={(id) => {
              setFound((f) => new Set(f).add(id));
              setOrange(id);
              music.chime();
              track(`orange-${id + 1}`, `found orange ${id + 1}`);
            }}
            onCat={(close) => {
              setByCat(close);
              setPetted(false);
            }}
            onPet={() => {
              setPetted(true);
              music.chime();
              track('cat', 'petted a cat');
            }}
            onWalk={() => {
              setWalked(true);
              setTour(null);
              leave();
            }}
          />
          <div ref={bubble} className={`pointer-events-none absolute left-0 top-0 w-max max-w-[17rem] ${hint && !busy ? '' : 'invisible'}`}>
            <div className="rounded-2xl border-[3px] border-ink bg-sheet px-4 py-2.5 text-center leading-snug">
              {hint === 'door' && near ? (
                <p className="font-semibold">{touch ? 'Tap the building to enter' : 'Press the up arrow to enter'}: {placeById(near).name}</p>
              ) : hint === 'cat' ? (
                <p className="font-semibold">{petted ? 'Purrrr…' : touch ? 'Tap the cat to pet it' : 'Click the cat or press Enter to pet it'}</p>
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
          {treat && !tour && !open && finale !== 'shown' && (
            <section role="status" className="slide-in panel fixed inset-x-2 top-[7.6rem] z-20 mx-auto max-w-md p-3 pl-4 sm:top-[8.6rem] xl:top-24">
              <div className="flex items-start justify-between gap-2">
                <h2 className="pt-1.5 text-2xl leading-tight">{found.size === ORANGES.length ? 'You found all 5 oranges!' : `Orange ${found.size} of ${ORANGES.length}`}</h2>
                <button type="button" onClick={() => setOrange(null)} aria-label="Close" className="-mr-1 grid h-11 w-11 shrink-0 cursor-pointer place-items-center">
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <p className="pb-1 leading-relaxed">{treat.fact}</p>
              {treat.link && <a className="btn my-2 bg-sticker text-ink" href={treat.link.href} target="_blank" rel="noreferrer">{treat.link.label}</a>}
            </section>
          )}
          {treat && found.size === ORANGES.length && <Confetti />}
          {tour && (
            <TourCard
              index={tour.index}
              arrived={tour.arrived}
              paused={tour.paused}
              onPause={() => setTour({ ...tour, paused: !tour.paused })}
              onMore={() => {
                const { id } = TOUR[tour.index];
                setTour(null);
                if (tour.arrived) setOpen(id);
                else town.current?.goTo(id);
              }}
              onEnd={endTour}
            />
          )}
          <Badges card={side} visited={visited} onGo={(id) => town.current?.goTo(id)} />
          {open && <PlaceCard id={open} reduced={reduced} onClose={leave} />}
          {finale === 'shown' && !open && <Finale onResume={showCv} onContact={showEmail} onClose={() => setFinale('done')} />}
        </main>
        <ResumeModal isOpen={popup === 'cv'} onClose={closePopup} />
        <EmailModal isOpen={popup === 'email'} onClose={closePopup} />
      </div>
    </LangProvider>
  );
}
