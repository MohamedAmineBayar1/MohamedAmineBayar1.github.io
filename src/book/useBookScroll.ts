import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { progressToView, scrollTopForView } from './flip';

const IDLE_MS = 150;
/** Closer to a whole page than this counts as settled: scroll positions are whole pixels. */
const SETTLED = 0.005;
/**
 * A rest this far into a turn completes it in the direction of travel. Plain rounding would pull the
 * page back after every notch of a slow mouse wheel (about an eighth of a turn), so it never turned.
 */
const NUDGE = 0.06;

export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/**
 * Scroll distance from the first view to the last: one stage height per turn. Measured on the stage
 * (100svh), not the window, so a phone's collapsing address bar does not move the snap points.
 */
function maxScroll(views: number) {
  const stage = document.querySelector<HTMLElement>('[data-book-stage]');
  return (stage?.offsetHeight ?? 0) * (views - 1);
}

function read(views: number) {
  const max = maxScroll(views);
  let { view, turn } = progressToView(max > 0 ? window.scrollY / max : 0, views);
  if (turn > 1 - SETTLED) {
    view += 1;
    turn = 0;
  }
  return { view, turn: turn < SETTLED ? 0 : turn };
}

/** Scroll position is the single source of truth for what the book shows. */
export function useBookScroll(views: number) {
  const [position, setPosition] = useState({ view: 0, turn: 0 });
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const latest = useRef({ views, reduced });
  useLayoutEffect(() => {
    latest.current = { views, reduced };
  });

  const goToView = useCallback((target: number, instant = false) => {
    const { views: count, reduced: still } = latest.current;
    const view = Math.min(count - 1, Math.max(0, target));
    window.scrollTo({
      top: scrollTopForView(view, count, maxScroll(count)),
      behavior: instant ? 'instant' : still ? 'auto' : 'smooth',
    });
    // Jumps must not wait a frame for the scroll event: the next render already needs the new view.
    if (instant) setPosition({ view, turn: 0 });
  }, []);

  useEffect(() => {
    let frame = 0;
    let idle = 0;
    let touching = false;
    let last = window.scrollY;
    let forward = true;

    const update = () => {
      frame = 0;
      const next = read(latest.current.views);
      setPosition((old) => (old.view === next.view && old.turn === next.turn ? old : next));
    };
    const snapLater = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const { view, turn } = read(latest.current.views);
        // A finger resting mid-turn is still holding the page.
        if (turn !== 0 && !touching) goToView(view + Number(turn > (forward ? NUDGE : 1 - NUDGE)));
      }, IDLE_MS);
    };
    const onScroll = () => {
      if (window.scrollY !== last) {
        forward = window.scrollY > last;
        last = window.scrollY;
      }
      if (!frame) frame = requestAnimationFrame(update);
      snapLater();
    };
    const onTouchStart = () => {
      touching = true;
    };
    const onTouchEnd = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      snapLater();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [goToView]);

  return { ...position, goToView };
}
