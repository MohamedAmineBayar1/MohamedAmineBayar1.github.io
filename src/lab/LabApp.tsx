import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, FileText, Github, Linkedin, List, Mail, Moon, Play, Sun } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { LangProvider, useLang, type Lang } from '../i18n';
import { useTheme } from '../useTheme';
import type { Content, Project } from '../types/portfolio';
import { ISLANDS } from './islands';
import { World } from './world';

const tabTitle = (c: Content) => `Mohamed Amine Bayar · ${c.lab.title}`;

export default function LabApp() {
  return (
    <LangProvider title={tabTitle}>
      <Lab />
    </LangProvider>
  );
}

const two = (n: number) => String(n).padStart(2, '0');

function Lab() {
  const { lang, setLang, c } = useLang();
  const t = c.lab;
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [mobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);

  const projects = useMemo(() => {
    const all = new Map<string, Project>();
    [...c.projects, ...c.personalProjects].forEach((p) => all.set(p.id, p));
    return all;
  }, [c]);
  const tourCount = ISLANDS.length - 2; // islands between home and the lighthouse

  // Create the 3D world once.
  useEffect(() => {
    document.documentElement.style.scrollSnapType = 'y proximity';
    let world: World | null = null;
    try {
      world = new World(canvasRef.current!, {
        mobile,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        night: document.documentElement.classList.contains('dark'),
      });
      world.setLabels(labelRefs.current);
      worldRef.current = world;
    } catch {
      setFailed(true);
    }
    const onScroll = () => {
      const p = window.scrollY / window.innerHeight;
      world?.setProgress(p);
      setActive(Math.round(p));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      world?.destroy();
      worldRef.current = null;
    };
  }, [mobile]);

  useEffect(() => worldRef.current?.setNight(dark), [dark]);

  const goTo = useCallback((i: number) => {
    window.scrollTo({ top: i * window.innerHeight, behavior: 'smooth' });
  }, []);

  const chip =
    'inline-flex h-10 items-center gap-2 rounded-xl bg-surface/90 px-4 text-sm font-semibold text-fg shadow-[0_3px_0_rgba(13,27,76,0.25)] ring-1 ring-line backdrop-blur transition hover:-translate-y-0.5 hover:text-cobalt cursor-pointer';
  const iconBtn =
    'grid h-9 w-9 place-items-center rounded-full ring-1 ring-line bg-surface/80 backdrop-blur text-fg hover:ring-cobalt transition cursor-pointer';

  return (
    <div className="relative text-fg">
      {/* Sky colour shows while the 3D world loads or if WebGL is missing */}
      <div className={`fixed inset-0 -z-10 ${dark ? 'bg-gradient-to-b from-[#050a1c] to-[#1a2a55]' : 'bg-gradient-to-b from-[#4b9be8] to-[#cfe6fb]'}`} />
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" aria-hidden />

      {failed && (
        <div className="fixed inset-x-4 top-24 z-20 mx-auto max-w-md rounded-2xl bg-surface p-5 text-sm ring-1 ring-line">
          {t.noWebgl}{' '}
          <a href="/" className="font-semibold text-cobalt underline">
            {t.classic}
          </a>
        </div>
      )}

      {/* Island name labels, positioned every frame by the 3D world */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {ISLANDS.map((isl, i) => (
          <button
            key={isl.id}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            type="button"
            onClick={() => goTo(i)}
            className="absolute left-0 top-0 flex flex-col items-center opacity-0 transition-opacity duration-300 cursor-pointer"
            tabIndex={-1}
          >
            <span className="whitespace-nowrap rounded-lg bg-surface px-3 py-1.5 font-display text-sm font-bold text-fg shadow-[0_3px_0_rgba(13,27,76,0.3)] ring-1 ring-line hover:text-cobalt md:text-base">
              {t.islands[isl.id]}
            </span>
            <span className="h-5 w-px bg-fg/50" />
          </button>
        ))}
      </div>

      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-4 md:p-6">
        <a href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0d1b4c] dark:text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-sm font-extrabold text-ink">AB</span>
          <span className="hidden sm:inline">{PERSONAL_INFO.shortName}</span>
        </a>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={c.ui.language} className="flex h-9 items-center rounded-full bg-surface/80 p-0.5 ring-1 ring-line backdrop-blur">
            {(['en', 'fr'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`h-8 rounded-full px-2.5 font-mono text-xs font-medium uppercase transition-colors cursor-pointer ${
                  lang === l ? 'bg-fg text-paper' : 'text-fg/60 hover:text-fg'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button type="button" onClick={toggle} className={iconBtn} aria-label={dark ? c.ui.toLight : c.ui.toDark} title={dark ? c.ui.toLight : c.ui.toDark}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <a href={PERSONAL_INFO.resumePdfPath} target="_blank" rel="noreferrer" className={iconBtn} aria-label={c.ui.resume} title={c.ui.resume}>
            <FileText className="h-4 w-4" />
          </a>
          <a
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-cobalt px-4 text-sm font-semibold text-white transition hover:bg-cobalt-deep dark:bg-cobalt-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{t.classic}</span>
          </a>
        </div>
      </header>

      {/* Stop dots (desktop) */}
      <nav aria-label={t.tourNav} className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2.5 md:flex">
        {ISLANDS.map((isl, i) => (
          <button
            key={isl.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={t.islands[isl.id]}
            aria-current={active === i ? 'step' : undefined}
            title={t.islands[isl.id]}
            className="group flex h-4 w-4 items-center justify-center cursor-pointer"
          >
            <span
              className={`block rounded-full ring-1 ring-[#0d1b4c]/40 transition-all dark:ring-white/50 ${
                active === i ? 'h-3.5 w-3.5 bg-lime' : 'h-2 w-2 bg-white/80 group-hover:bg-lime'
              }`}
            />
          </button>
        ))}
      </nav>

      {/* Bottom chips on the overview */}
      <div
        className={`fixed inset-x-4 bottom-5 z-30 flex items-end justify-between gap-3 transition-opacity duration-300 md:inset-x-6 md:bottom-6 ${
          active === 0 ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button type="button" onClick={() => goTo(1)} className={chip}>
          <ArrowDown className="h-4 w-4 animate-bounce" />
          {t.startTour}
        </button>
        <a href="/#projects" className={`${chip} hidden sm:inline-flex`}>
          <List className="h-4 w-4" />
          {t.list}
        </a>
      </div>

      {/* Scroll sections: one per stop */}
      <main className="pointer-events-none relative z-20">
        <section className="relative h-[100svh] snap-start">
          <div className="px-5 pt-24 md:px-8 md:pt-28">
            <p className="font-mono text-xs tracking-wide text-[#0d1b4c]/80 md:text-sm dark:text-white/75">{t.kicker}</p>
            <h1 className="mt-2 max-w-4xl font-display text-[clamp(2.6rem,8.5vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-[#0d1b4c] [text-shadow:0_2px_24px_rgba(255,255,255,0.35)] dark:text-white dark:[text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
              {t.heroTitle}
            </h1>
            <p className="mt-4 max-w-md text-base font-medium text-[#0d1b4c]/85 md:text-lg dark:text-white/85">{t.heroSub}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface/85 px-3 py-1 text-xs text-fg ring-1 ring-line backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-lime ring-1 ring-ink/20" />
              {c.availability.headline} · {c.ui.hero.from} {c.availability.start}
            </p>
          </div>
        </section>

        {ISLANDS.slice(1, -1).map((isl, idx) => {
          const p = projects.get(isl.id);
          return (
            <section key={isl.id} className="relative flex h-[100svh] snap-start items-end px-4 pb-5 md:items-center md:px-8 md:pb-0">
              {p && <ProjectCard p={p} index={idx + 1} total={tourCount} label={t.island} compact={mobile} />}
            </section>
          );
        })}

        <section className="relative flex h-[100svh] snap-start items-end px-4 pb-5 md:items-center md:px-8 md:pb-0">
          <article className="pointer-events-auto w-full max-w-[26rem] rounded-3xl bg-surface/95 p-6 shadow-2xl ring-1 ring-line backdrop-blur md:p-7">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{t.islands.contact}</p>
            <h2 className="mt-1 font-display text-2xl font-bold leading-tight tracking-[-0.02em] md:text-3xl">{t.contactTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-fg/80">{t.contactText}</p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
              <span className="h-2 w-2 rounded-full bg-lime ring-1 ring-ink/20" />
              {c.availability.headline} · {c.ui.hero.from} {c.availability.start}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-deep dark:bg-cobalt-deep"
              >
                <Mail className="h-4 w-4" /> {t.email}
              </a>
              <a href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-line transition hover:ring-cobalt">
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
              <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-line transition hover:ring-cobalt">
                <Github className="h-4 w-4" /> GitHub
              </a>
              <a href={PERSONAL_INFO.resumePdfPath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-line transition hover:ring-cobalt">
                <FileText className="h-4 w-4" /> {c.ui.resume}
              </a>
            </div>
            <button type="button" onClick={() => goTo(0)} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg cursor-pointer">
              <ArrowUp className="h-4 w-4" /> {t.backToStart}
            </button>
          </article>
        </section>
      </main>
    </div>
  );
}

function ProjectCard({ p, index, total, label, compact }: { p: Project; index: number; total: number; label: string; compact: boolean }) {
  return (
    <article className="pointer-events-auto max-h-[52svh] w-full max-w-[26rem] overflow-y-auto rounded-3xl bg-surface/95 p-5 shadow-2xl ring-1 ring-line backdrop-blur md:max-h-none md:p-7">
      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
        <span className="text-cobalt">
          {label} {two(index)} / {two(total)}
        </span>{' '}
        · {p.context} · {p.year}
      </p>
      <h2 className="mt-1.5 font-display text-xl font-bold leading-tight tracking-[-0.02em] md:text-[1.7rem]">{p.title}</h2>
      <p className="mt-2.5 text-sm leading-relaxed text-fg/80">{p.summary}</p>
      {p.metrics.length > 0 && (
        <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-line py-3">
          {p.metrics.slice(0, 3).map((m) => (
            <div key={m.label}>
              <dd className="font-display text-lg font-bold text-cobalt md:text-xl">{m.value}</dd>
              <dt className="text-[11px] leading-snug text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      )}
      {!compact && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.slice(0, 7).map((s) => (
            <li key={s} className="rounded-full bg-paper px-2.5 py-1 font-mono text-[11px] ring-1 ring-line">
              {s}
            </li>
          ))}
        </ul>
      )}
      {p.links && p.links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {p.links.map((l) => {
            const Icon = l.icon === 'github' ? Github : l.icon === 'play' ? Play : ArrowUpRight;
            return (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-semibold text-paper transition hover:bg-cobalt hover:text-white"
              >
                <Icon className="h-4 w-4" /> {l.label}
              </a>
            );
          })}
        </div>
      )}
    </article>
  );
}
