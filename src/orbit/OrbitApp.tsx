import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Gamepad2 } from 'lucide-react';
import en from '../i18n/en';
import About from './About';
import Cv, { cvLink } from './Cv';
import Detail from './Detail';
import { ITEMS } from './items';
import Name from './Name';
import { portraitBox, stepOf } from './pose';
import { Scene, type Frame } from './scene';
import { useMotion } from './useMotion';
import { readView } from './view';
import Welcome from './Welcome';

const LAST = ITEMS.length - 1;

/** The portfolio as eight project cards circling a portrait; scrolling lines them up, a click opens one. */
export default function OrbitApp() {
  const { motion, toggleMotion } = useMotion();
  const reduced = !motion;
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  /** Where to put the page and the focus back once a project closes. */
  const back = useRef<{ y: number | null; focus: Element | null }>({ y: null, focus: null });

  /** True when the browser can't draw the scene: the page then works as a plain list. */
  const [flat, setFlat] = useState(false);
  const [view, setView] = useState(readView);
  const [active, setActive] = useState(0);
  const [inGallery, setInGallery] = useState(false);
  const [past, setPast] = useState(false);
  const [hover, setHover] = useState(-1);
  const [open, setOpen] = useState(-1);
  const [revealAll, setRevealAll] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const cv = cvLink(() => setCvOpen(true));

  useEffect(() => {
    const onResize = () => setView((old) => {
      const next = readView();
      return next.w === old.w && next.h === old.h ? old : next;
    });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!canvas.current) return;
    const onFrame = (f: Frame) => {
      const s = root.current?.style;
      s?.setProperty('--gallery', f.gallery.toFixed(3));
      s?.setProperty('--covered', f.covered.toFixed(3));
      setActive(f.active);
      setInGallery(f.gallery > 0.5);
      setPast(f.covered > 0.4);
    };
    try {
      scene.current = new Scene(canvas.current, { onFrame, onHover: setHover, onLost: () => setFlat(true) });
      scene.current.tags = tags.current;
    } catch (e) {
      console.warn('3D scene unavailable, showing the plain page:', e);
      setFlat(true);
    }
    return () => {
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!scene.current) return;
    Object.assign(scene.current, { reduced, revealAll, open });
  }, [reduced, revealAll, open]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!pill.current) return;
      pill.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      pill.current.classList.toggle('to-left', e.clientX > window.innerWidth - 330);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const stopTop = useCallback((i: number) => (i + 1) * stepOf(readView()), []);

  /** Scroll to a project; -1 is the opening screen. */
  const go = useCallback(
    (i: number) => window.scrollTo({ top: stopTop(i), behavior: reduced ? 'instant' : 'smooth' }),
    [reduced, stopTop],
  );

  const show = useCallback((i: number, fromList = false) => {
    back.current = { y: fromList ? window.scrollY : null, focus: document.activeElement };
    setOpen(i);
    if (!flat && fromList) {
      window.scrollTo({ top: stopTop(i), behavior: 'instant' });
      scene.current?.settle();
    }
  }, [flat, stopTop]);

  /** Next project, with the page following behind so that closing lands on the right card. */
  const next = useCallback((i: number) => {
    setOpen(i);
    back.current = { y: back.current.y, focus: null };
    if (!flat) {
      window.scrollTo({ top: stopTop(i), behavior: 'instant' });
      scene.current?.settle();
    }
  }, [flat, stopTop]);

  const close = useCallback(() => setOpen(-1), []);

  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('locked', open >= 0);
    if (open < 0 && wasOpen.current) {
      const { y, focus } = back.current;
      if (y !== null) {
        window.scrollTo({ top: y, behavior: 'instant' });
        scene.current?.settle();
      }
      if (focus instanceof HTMLElement && focus !== document.body) focus.focus({ preventScroll: true });
    }
    wasOpen.current = open >= 0;
  }, [open]);

  useEffect(() => {
    if (flat) return;
    const onKey = (e: KeyboardEvent) => {
      if (open >= 0 || e.altKey || e.ctrlKey || e.metaKey || past) return;
      if (e.key === 'ArrowRight') go(inGallery ? Math.min(active + 1, LAST) : 0);
      else if (e.key === 'ArrowLeft' && inGallery) go(active - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, flat, go, inGallery, open, past]);

  const onStageClick = (e: MouseEvent) => {
    if (flat || (e.target as Element).closest('a, button, .below')) return;
    const under = scene.current?.pick(e.clientX, e.clientY) ?? -1;
    const i = under >= 0 ? under : hover; // what the label promises, a click does
    if (i < 0) return;
    if (inGallery && i !== active) go(i);
    else show(i);
  };

  const step = stepOf(view);
  const vars = { '--step': `${step}px`, '--view': `${view.h}px`, '--head': `${portraitBox(view).top}px` } as CSSProperties;
  const phase = open >= 0 ? 'detail' : past ? 'below' : inGallery ? 'gallery' : 'hero';
  const item = ITEMS[active];

  return (
    <div ref={root} className={`orbit ${flat ? 'flat' : ''}`} data-phase={phase} data-motion={motion ? 'on' : 'off'} style={vars}>
      <div className="sky" aria-hidden />

      <header className="bar" inert={open >= 0}>
        <a className="logo" href="#top" onClick={(e) => { e.preventDefault(); go(-1); }}>
          <svg viewBox="0 0 32 32" aria-hidden>
            <ellipse cx="16" cy="16" rx="14" ry="5.4" transform="rotate(-24 16 16)" />
            <circle cx="16" cy="16" r="4.6" />
          </svg>
          Amine Bayar
        </a>
        <nav aria-label="Main">
          <a href="#work" onClick={(e) => { if (!flat) { e.preventDefault(); go(0); } }}>Work <sup>{ITEMS.length}</sup></a>
          <a href="#about">About</a>
          <a href="/play/">Play the game</a>
        </nav>
        <div className="bar-end">
          <a className="round play" href="/play/" aria-label="Play the game" title="Play the game"><Gamepad2 aria-hidden /></a>
          <a className="pill-btn plain cv-btn" {...cv}><span>View my </span>CV</a>
          <a className="pill-btn" href="#contact">Contact <ArrowUpRight aria-hidden /></a>
        </div>
      </header>

      <main
        inert={open >= 0}
        onClick={onStageClick}
        onTouchStart={(e) => { swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s || !inGallery || past) return;
          const dx = e.changedTouches[0].clientX - s.x;
          const dy = e.changedTouches[0].clientY - s.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) go(Math.min(LAST, active - Math.sign(dx)));
        }}
        style={{ cursor: hover >= 0 ? 'pointer' : undefined }}
      >
        <div className="stage">
          <h1 className="name"><span className="sr">Mohamed Amine Bayar, AI Engineer</span><Name /></h1>
          {flat && <img className="still" src="/assets/orbit_portrait.webp" alt="" />}
          <canvas ref={canvas} aria-hidden hidden={flat} />

          <div className="hero-hud">
            {!flat && ITEMS.map((it, i) => (
              <span key={it.art} ref={(el) => { tags.current[i] = el; }} className="name-tag" aria-hidden><i>Project</i> {it.name}</span>
            ))}
            <div className="intro">
              <p className="tag"><i aria-hidden /> AI Engineer · internship from {en.availability.start}</p>
              <p className="lead">I build AI systems that reason and explain themselves.</p>
            </div>
            {!flat && (
              <>
                <button type="button" className="cue" onClick={() => go(0)}><span>See my </span>{ITEMS.length} projects <ArrowDown aria-hidden /></button>
                <div className="switches">
                  <button type="button" role="switch" aria-checked={motion} className="switch" onClick={toggleMotion}>
                    Motion <span aria-hidden />
                  </button>
                  <button type="button" role="switch" aria-checked={revealAll} className="switch" aria-label="Show all in colour" onClick={() => setRevealAll((r) => !r)}>
                    <b>Show all in </b><b>colour</b> <span aria-hidden />
                  </button>
                </div>
              </>
            )}
          </div>

          {!flat && (
            <div className="gallery-hud">
              <div className="caption" key={active}>
                <p className="count">{active + 1} / {ITEMS.length}</p>
                <button type="button" className="title" onClick={() => show(active)} aria-label={`Open ${item.name}`}>
                  {item.name} <ArrowUpRight aria-hidden />
                </button>
                <p className="kind">{item.kind}, {item.project.year}</p>
              </div>
              <div className="arrows">
                <button type="button" className="round" onClick={() => go(active - 1)} aria-label={active ? 'Previous project' : 'Back to the start'}>
                  {active ? <ArrowLeft aria-hidden /> : <ArrowUp aria-hidden />}
                </button>
                <button type="button" className="round" onClick={() => (active === LAST ? document.getElementById('about')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }) : go(active + 1))} aria-label={active === LAST ? 'On to the About section' : 'Next project'}>
                  {active === LAST ? <ArrowDown aria-hidden /> : <ArrowRight aria-hidden />}
                </button>
              </div>
              <nav className="dots" aria-label="Projects">
                {ITEMS.map((it, i) => (
                  <button key={it.art} type="button" onClick={() => go(i)} aria-label={it.name} title={it.name} aria-current={i === active || undefined} />
                ))}
              </nav>
            </div>
          )}
        </div>

        {/* Empty stretches of page: scrolling through them moves the cards behind. */}
        <div id="top" className="stop" />
        {!flat && ITEMS.map((it, i) => <div key={it.art} id={i ? undefined : 'work'} className={`stop ${i === LAST ? 'last' : ''}`} />)}

        <About id={flat ? 'work' : undefined} onOpen={(i) => show(i, true)} cv={cv} />
      </main>

      <div ref={pill} className="cursor" data-on={hover >= 0 && !past} aria-hidden>
        {hover >= 0 && <span>{inGallery && hover !== active ? 'View' : 'Open'} {ITEMS[hover].name} <ArrowUpRight /></span>}
      </div>

      <Welcome />
      {cvOpen && <Cv onClose={() => setCvOpen(false)} />}
      {open >= 0 && <Detail index={open} flat={flat} onClose={close} onNext={next} />}
      <p className="sr" aria-live="polite">{phase === 'gallery' ? `Project ${active + 1} of ${ITEMS.length}: ${item.name}` : ''}</p>
    </div>
  );
}
