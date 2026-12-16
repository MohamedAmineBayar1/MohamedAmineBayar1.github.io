import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
} from 'react';
import EmailModal from '../components/EmailModal';
import { useLang } from '../i18n';
import { BookControls } from './BookControls';
import type { Variant } from './BookApp';
import { BookPageView, PAGE_OPTS } from './BookPageView';
import { pagesForView, viewCount, viewForPage } from './flip';
import { buildPages, chapterFromHash, chapterStart } from './pages';
import { useBookScroll, useMediaQuery } from './useBookScroll';

const SPREAD = '(min-width: 1024px)';
const REDUCED = '(prefers-reduced-motion: reduce)';
/** Share of a page, from its outer edge, where a click turns it. */
const EDGE = 0.15;
const SWIPE = 50;

/** Pages do not change while a leaf turns, only the boxes around them do. */
const Page = memo(BookPageView);

type Side = 'left' | 'right';
interface Slot {
  index: number;
  side: Side;
  /** Belongs to the view being turned to. */
  next: boolean;
}

/** Where a page sits and how far it is turned. `alone`: nothing of the other view shares its half. */
function pose(slot: Slot, turn: number, alone: boolean, spread: boolean, reduced: boolean): { style: CSSProperties; shade: number } {
  const shown = (visible: boolean) => (visible ? undefined : 'hidden');
  if (reduced) {
    return {
      style: slot.next
        ? { zIndex: 2, opacity: turn, visibility: shown(turn > 0) }
        : { zIndex: 1, opacity: alone ? 1 - turn : 1 },
      shade: 0,
    };
  }
  const shade = Math.sin(Math.PI * turn);
  const leaf: CSSProperties = { zIndex: 3, willChange: turn > 0 ? 'transform' : undefined };
  const rotate = (deg: number) => (turn > 0 ? `rotateY(${deg}deg)` : undefined);

  if (!spread) {
    if (slot.next) return { style: { zIndex: 1, visibility: shown(turn > 0) }, shade };
    return {
      style: { ...leaf, transformOrigin: 'left center', transform: rotate(-110 * turn), opacity: turn < 0.6 ? 1 : (1 - turn) / 0.4 },
      shade,
    };
  }
  if (!slot.next && slot.side === 'right') {
    // Front of the turning leaf.
    return { style: { ...leaf, transformOrigin: 'left center', transform: rotate(-180 * turn), visibility: shown(turn < 0.5) }, shade };
  }
  if (slot.next && slot.side === 'left') {
    // Back of the same leaf, landing on the left.
    return { style: { ...leaf, transformOrigin: 'right center', transform: rotate(180 * (1 - turn)), visibility: shown(turn >= 0.5) }, shade };
  }
  // The pages under the leaf.
  return { style: { zIndex: 1, visibility: shown(!slot.next || turn > 0) }, shade };
}

export function MangaBook({ variant, onOpenResume }: { variant: Variant; onOpenResume: () => void }) {
  const { c, lang } = useLang();
  const pages = useMemo(() => buildPages(c, PAGE_OPTS), [c]);
  const spread = useMediaQuery(SPREAD);
  const reduced = useMediaQuery(REDUCED);
  const views = viewCount(pages.length, spread);
  const { view: scrolled, turn, goToView } = useBookScroll(views);
  const view = Math.min(scrolled, views - 1);
  /** The view the leaf is closest to: the one that can be used, numbered and linked. */
  const shown = Math.min(views - 1, Math.round(view + turn));

  const [emailOpen, setEmailOpen] = useState(false);
  const openEmail = useCallback(() => setEmailOpen(true), []);
  const closeEmail = useCallback(() => setEmailOpen(false), []);

  const stage = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  /** Id of the page the reader is on. It survives spread/single and language changes. */
  const [hashPage] = useState(() => {
    const chapter = chapterFromHash(location.hash);
    return chapter ? pages[chapterStart(pages, chapter)].id : 'cover';
  });
  const anchor = useRef(hashPage);
  /** Id of a page that was asked for, while the scroll is still on its way there. */
  const wanted = useRef<string | null>(null);

  const latest = useRef({ pages, spread, shown });
  useLayoutEffect(() => {
    latest.current = { pages, spread, shown };
  });

  const indexOf = useCallback((id: string) => Math.max(0, latest.current.pages.findIndex((page) => page.id === id)), []);

  const syncHash = useCallback(() => {
    const chapter = latest.current.pages[indexOf(anchor.current)].chapter;
    const hash = chapter ? `#${chapter}` : '';
    if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
  }, [indexOf]);

  /** Scrolls (or jumps) to the view that holds a page. */
  const goToPage = useCallback(
    (index: number, instant = false) => {
      const now = latest.current;
      const id = now.pages[index].id;
      const target = viewForPage(index, now.spread);
      if (instant || target === now.shown) {
        anchor.current = id;
        wanted.current = null;
        syncHash();
      } else {
        wanted.current = id;
      }
      goToView(target, instant);
    },
    [goToView, syncHash],
  );

  const goToShown = useCallback(
    (target: number) => {
      const { pages: list, spread: two } = latest.current;
      const clamped = Math.min(viewCount(list.length, two) - 1, Math.max(0, target));
      const [left, right] = pagesForView(clamped, list.length, two);
      goToPage(left ?? right ?? 0);
    },
    [goToPage],
  );

  /** One view forward or back, counting from where the scroll is already heading. */
  const step = useCallback(
    (delta: number) => {
      const from = wanted.current === null ? latest.current.shown : viewForPage(indexOf(wanted.current), latest.current.spread);
      goToShown(from + delta);
    },
    [goToShown, indexOf],
  );

  // First load (chapter link), then every spread/single or language change: same page, no animation.
  const layout = `${spread}-${lang}`;
  const done = useRef<{ layout: string; shown: number } | null>(null);
  useLayoutEffect(() => {
    const last = done.current;
    if (last && last.layout === layout && last.shown === shown) return;
    done.current = { layout, shown };

    if (!last || last.layout !== layout) {
      wanted.current = null;
      goToView(viewForPage(indexOf(anchor.current), spread), true);
      return;
    }
    if (wanted.current !== null) {
      if (viewForPage(indexOf(wanted.current), spread) !== shown) return; // still on the way
      anchor.current = wanted.current;
      wanted.current = null;
    } else {
      const visible = pagesForView(shown, pages.length, spread).filter((i) => i !== null);
      if (!visible.includes(indexOf(anchor.current))) anchor.current = pages[visible[0]].id;
    }
    syncHash();
  }, [layout, shown, spread, pages, goToView, indexOf, syncHash]);

  // A new stage size moves every snap point: put the same page back under the reader.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let size = `${el.offsetWidth}x${el.offsetHeight}`;
    const observer = new ResizeObserver(() => {
      const next = `${el.offsetWidth}x${el.offsetHeight}`;
      if (next === size) return;
      size = next;
      goToView(viewForPage(indexOf(wanted.current ?? anchor.current), latest.current.spread), true);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [goToView, indexOf]);

  useEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const onHashChange = () => {
      const chapter = chapterFromHash(location.hash);
      if (chapter) goToPage(chapterStart(latest.current.pages, chapter), true);
    };
    // Scrolling by hand cancels the page that was being scrolled to.
    const forget = () => {
      wanted.current = null;
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('wheel', forget, { passive: true });
    window.addEventListener('pointerdown', forget);
    return () => {
      history.scrollRestoration = restoration;
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('wheel', forget);
      window.removeEventListener('pointerdown', forget);
    };
  }, [goToPage]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      // Space on a button or link presses it.
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a')) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') step(1);
      else if (event.key === 'ArrowLeft' || event.key === 'PageUp') step(-1);
      else if (event.key === ' ') step(event.shiftKey ? -1 : 1);
      else if (event.key === 'Home') goToShown(0);
      else if (event.key === 'End') goToShown(Number.MAX_SAFE_INTEGER);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, goToShown]);

  // Without the curl, a jump (key, button, link) still fades in.
  useLayoutEffect(() => {
    if (reduced && turn === 0) book.current?.animate([{ opacity: 0.25 }, { opacity: 1 }], 220);
    // Only when the view changes, not on every scrolled pixel.
  }, [view, reduced]);

  const onTouchStart = (event: TouchEvent) => {
    const finger = event.touches[0];
    touch.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    // While zoomed in, a sideways drag is panning.
    if (!start || (window.visualViewport?.scale ?? 1) > 1.01) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  /** -1, 1 or 0: which way a pointer at this spot would turn. */
  const edge = (event: MouseEvent<HTMLElement>, side: Side) => {
    if ((event.target as Element).closest('a, button')) return 0;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    if (x > 1 - EDGE && (!spread || side === 'right') && shown < views - 1) return 1;
    if (x < EDGE && (!spread || side === 'left') && shown > 0) return -1;
    return 0;
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>, side: Side) => {
    event.currentTarget.style.cursor = edge(event, side) ? 'pointer' : '';
  };
  const onClick = (event: MouseEvent<HTMLElement>, side: Side) => {
    const delta = edge(event, side);
    if (delta) step(delta);
  };

  // Only the current and the next view are drawn.
  const current = pagesForView(view, pages.length, spread);
  const upcoming = view + 1 < views ? pagesForView(view + 1, pages.length, spread) : [null, null];
  const slots: Slot[] = [current, upcoming]
    .flatMap((pair, which) =>
      pair.flatMap((index, half) => (index === null ? [] : [{ index, side: half ? 'right' : 'left', next: which === 1 } as Slot])),
    )
    .sort((a, b) => a.index - b.index);
  const usable = pagesForView(shown, pages.length, spread);

  // A closed book (cover or back cover alone in a spread) sits in the middle.
  const progress = reduced ? shown - view : turn;
  const at = view + progress;
  const shift = spread ? Math.max(0, at - (views - 2)) - Math.max(0, 1 - at) : 0;

  const numbers = usable.filter((i) => i !== null);
  const label = shown === 0 ? c.book.turnHint : `${c.book.page} ${numbers.join('–')} / ${pages.length - 1}`;

  return (
    <>
      <main data-book-track className="mb-track" style={{ '--turns': views - 1 } as CSSProperties}>
        <div ref={stage} data-book-stage className="mb-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="mb-fit">
            <div
              ref={book}
              className={`mb-book ${spread ? 'mb-spread' : ''}`}
              style={shift ? { transform: `translateX(${shift * 25}%)` } : undefined}
            >
              {slots.map((slot) => {
                const alone = !slots.some((other) => other.side === slot.side && other.next !== slot.next);
                const { style, shade } = pose(slot, turn, alone, spread, reduced);
                const hidden = !usable.includes(slot.index);
                return (
                  <div
                    key={pages[slot.index].id}
                    className="mb-slot"
                    data-index={slot.index}
                    data-side={spread ? slot.side : 'single'}
                    style={style}
                    inert={hidden}
                    aria-hidden={hidden || undefined}
                    onClick={(event) => onClick(event, slot.side)}
                    onPointerMove={(event) => onPointerMove(event, slot.side)}
                  >
                    <Page
                      page={pages[slot.index]}
                      index={slot.index}
                      variant={variant}
                      pages={pages}
                      onGoTo={goToPage}
                      onOpenResume={onOpenResume}
                      onOpenEmail={openEmail}
                    />
                    {shade > 0 && <span className="mb-shade" style={{ opacity: shade }} />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
      <BookControls
        label={label}
        canPrev={shown > 0}
        canNext={shown < views - 1}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onOpenResume={onOpenResume}
      />
      <EmailModal isOpen={emailOpen} onClose={closeEmail} />
    </>
  );
}
