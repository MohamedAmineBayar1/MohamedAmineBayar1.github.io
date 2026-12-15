import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Github, Linkedin, Mail, MapPin, Menu, Moon, Play, Sun, X } from 'lucide-react';
import { CORE_SKILLS, PERSONAL_INFO } from '../data/portfolioData';
import { useLang, type Lang } from '../i18n';
import { useTheme } from '../useTheme';
import { useSiteStyle } from '../siteStyle';
import { Reveal } from '../components/ui';
import type { Project } from '../types/portfolio';

const two = (n: number) => String(n).padStart(2, '0');

/** The manga version of the portfolio: same content, shonen-manga look, headlines only. */
export default function MangaPage({ onOpenResume }: { onOpenResume: () => void }) {
  const { c } = useLang();
  const m = c.manga;

  return (
    <div className="min-h-screen bg-paper text-fg">
      <MangaNav onOpenResume={onOpenResume} />
      <main className="mx-auto max-w-6xl px-4 pb-10 md:px-8">
        <Cover onOpenResume={onOpenResume} />

        {/* Power levels */}
        <section aria-label="Highlights" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {c.heroStats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05} className="ink-sm bg-surface p-4">
              <p className="font-manga text-4xl leading-none text-manga md:text-5xl">{s.value}</p>
              <p className="mt-2 text-xs font-semibold leading-snug text-fg/75">{s.label}</p>
            </Reveal>
          ))}
        </section>

        <Chapter id="projects" n={1} title={m.chapters.projects}>
          <Panels projects={c.projects} spans={['md:col-span-4', 'md:col-span-2', 'md:col-span-2', 'md:col-span-4', 'md:col-span-3', 'md:col-span-3']} />
        </Chapter>

        <Chapter id="personal" n={2} title={m.chapters.personal}>
          <Panels projects={c.personalProjects} spans={['md:col-span-4', 'md:col-span-2', 'md:col-span-6']} start={c.projects.length} />
        </Chapter>

        <Chapter id="experience" n={3} title={m.chapters.journey}>
          <div className="grid gap-4 md:grid-cols-4">
            {c.experiences.map((e, i) => (
              <Reveal key={e.id} delay={i * 0.05} className="ink ink-press flex flex-col bg-surface p-5">
                <span className="self-start bg-fg px-2 py-0.5 font-mono text-[11px] font-bold text-paper">{e.period}</span>
                <h3 className="mt-3 font-manga text-2xl leading-tight tracking-wide">{e.role}</h3>
                <p className="font-bold text-manga">{e.company}</p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {e.technologies.slice(0, 3).map((t) => (
                    <li key={t} className="border-2 border-fg px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <h3 className="mt-10 font-manga text-3xl tracking-wide">{m.training}</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {c.education.map((ed) => (
              <Reveal key={ed.institution} className="ink-sm flex items-center gap-4 bg-surface p-4">
                <span className="grid h-14 w-14 flex-none place-items-center bg-manga font-manga text-xl text-white">
                  {ed.institution.slice(0, 2)}
                </span>
                <div>
                  <p className="font-bold leading-tight">{ed.degree}</p>
                  <p className="text-sm text-fg/70">
                    {ed.institution} · {ed.period}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Chapter>

        <Chapter id="skills" n={4} title={m.chapters.skills}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.skillCategories.map((cat, i) => (
              <Reveal key={cat.title} delay={i * 0.04} className="ink-sm bg-surface p-5">
                <h3 className="font-manga text-2xl tracking-wide">{cat.title}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {cat.skills.map((s) => (
                    <li
                      key={s}
                      className={`border-2 border-fg px-2 py-0.5 text-xs font-semibold ${CORE_SKILLS.has(s) ? 'bg-fg text-paper' : ''}`}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </Chapter>

        <Chapter id="contact" n={5} title={m.chapters.contact}>
          <Reveal className="ink relative overflow-hidden bg-surface p-6 md:p-10">
            <div className="halftone pointer-events-none absolute inset-0 text-fg/[0.07]" />
            <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="bubble inline-block px-6 py-4 font-manga text-3xl leading-tight tracking-wide md:text-5xl">{m.contactTitle}</p>
                <p className="mt-8 inline-flex items-center gap-2 font-bold">
                  <span className="h-3 w-3 rounded-full bg-manga" />
                  {c.availability.headline} · {c.ui.hero.from} {c.availability.start}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
                <Btn href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(c.ui.contact.mailSubject)}`} primary icon={<Mail className="h-4 w-4" />}>
                  {c.ui.contact.write}
                </Btn>
                <Btn href={PERSONAL_INFO.linkedinUrl} icon={<Linkedin className="h-4 w-4" />}>
                  LinkedIn
                </Btn>
                <Btn href={PERSONAL_INFO.githubUrl} icon={<Github className="h-4 w-4" />}>
                  GitHub
                </Btn>
              </div>
            </div>
          </Reveal>
        </Chapter>
      </main>

      <footer className="border-t-[3px] border-fg py-8 text-center">
        <p className="font-manga text-3xl tracking-wide">{m.end}</p>
        <p className="mt-1 text-xs text-fg/60">
          © {new Date().getFullYear()} {PERSONAL_INFO.name}
        </p>
      </footer>
    </div>
  );
}

/* ---------- Top bar ---------- */

function MangaNav({ onOpenResume }: { onOpenResume: () => void }) {
  const { lang, setLang, c } = useLang();
  const { theme, toggle } = useTheme();
  const { setStyle } = useSiteStyle();
  const [open, setOpen] = useState(false);
  const m = c.manga;
  const links = [
    ['projects', m.chapters.projects],
    ['personal', m.chapters.personal],
    ['experience', m.chapters.journey],
    ['skills', m.chapters.skills],
    ['contact', m.chapters.contact],
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-fg bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
        <a href="#top" className="flex items-center gap-2">
          <span className="flex h-9 items-center whitespace-nowrap bg-fg px-2 font-manga text-xl tracking-wider text-paper">
            A<span className="text-manga">B</span>
          </span>
          <span className="hidden font-manga text-2xl tracking-wide min-[420px]:inline">{PERSONAL_INFO.shortName}</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="font-manga text-xl tracking-wide hover:text-manga">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <StyleSwitch current="manga" onPick={setStyle} labels={m} />
          <div role="group" aria-label={c.ui.language} className="flex h-9 items-center border-2 border-fg">
            {(['en', 'fr'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`h-full px-2 font-mono text-xs font-bold uppercase cursor-pointer ${lang === l ? 'bg-fg text-paper' : ''}`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggle}
            className="grid h-9 w-9 place-items-center border-2 border-fg hover:bg-fg hover:text-paper cursor-pointer"
            aria-label={theme === 'dark' ? c.ui.toLight : c.ui.toDark}
            title={theme === 'dark' ? c.ui.toLight : c.ui.toDark}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            className="hidden h-9 items-center gap-2 border-2 border-fg bg-manga px-3 text-sm font-bold text-white sm:inline-flex cursor-pointer"
          >
            <FileText className="h-4 w-4" /> {c.ui.resume}
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center lg:hidden cursor-pointer"
            aria-label={open ? c.ui.closeMenu : c.ui.openMenu}
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t-2 border-fg px-4 pb-5 lg:hidden">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="block border-b-2 border-fg/15 py-3 font-manga text-3xl tracking-wide">
              {label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onOpenResume();
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 border-2 border-fg bg-manga py-3 font-bold text-white"
          >
            <FileText className="h-4 w-4" /> {c.ui.viewResume}
          </button>
        </div>
      )}
    </header>
  );
}

/** Classic / Manga switch, shared with the classic navbar. */
export function StyleSwitch({
  current,
  onPick,
  labels,
  tone = 'manga',
}: {
  current: 'classic' | 'manga';
  onPick: (s: 'classic' | 'manga') => void;
  labels: { classic: string; manga: string; styleLabel: string };
  tone?: 'manga' | 'light' | 'onBlue';
}) {
  const wrap =
    tone === 'manga' ? 'border-2 border-fg' : tone === 'light' ? 'rounded-full ring-1 ring-line p-0.5' : 'rounded-full ring-1 ring-white/30 p-0.5';
  const on =
    tone === 'manga' ? 'bg-manga text-white' : tone === 'light' ? 'rounded-full bg-fg text-paper' : 'rounded-full bg-white text-cobalt-deep';
  const off = tone === 'onBlue' ? 'text-white/75 hover:text-white' : 'opacity-70 hover:opacity-100';
  const font = tone === 'manga' ? 'font-manga text-base tracking-wide' : 'text-xs font-semibold';
  return (
    <div role="group" aria-label={labels.styleLabel} className={`flex h-9 items-center ${wrap}`}>
      {(['classic', 'manga'] as const).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => s !== current && onPick(s)}
          aria-pressed={current === s}
          className={`h-full px-2.5 transition-colors cursor-pointer ${font} ${current === s ? on : off}`}
        >
          {labels[s]}
        </button>
      ))}
    </div>
  );
}

/* ---------- Cover (hero) ---------- */

function Cover({ onOpenResume }: { onOpenResume: () => void }) {
  const { c } = useLang();
  const m = c.manga;
  const [first, ...rest] = PERSONAL_INFO.name.split(' ');
  return (
    <section id="top" className="ink relative mt-6 grid overflow-hidden bg-surface lg:grid-cols-[1.1fr_0.9fr]">
      <div className="halftone pointer-events-none absolute inset-0 text-fg/[0.07]" />

      {/* Portrait panel (first on phones, so the avatar is visible right away) */}
      <div className="relative order-first h-[min(42svh,360px)] overflow-hidden border-b-[3px] border-fg lg:order-last lg:h-[clamp(380px,calc(100svh-8rem),620px)] lg:border-b-0 lg:border-l-[3px]">
        <div className="speedlines absolute inset-0 text-fg/20" />
        <div className="absolute left-1/2 top-[42%] h-[62%] w-auto -translate-x-1/2 -translate-y-1/2 rounded-full bg-manga aspect-square" />
        <img
          src={PERSONAL_INFO.avatarSrc}
          alt={c.ui.hero.portraitAlt}
          className="absolute inset-x-0 bottom-0 mx-auto h-[94%] w-auto object-contain object-bottom drop-shadow-[6px_6px_0_rgba(0,0,0,0.25)]"
        />
        <span className="absolute right-3 top-3 rotate-6 border-2 border-fg bg-sticker px-3 py-1 font-manga text-lg tracking-wide text-ink shadow-[3px_3px_0_var(--color-fg)]">
          {m.vol}
        </span>
        <span
          aria-hidden
          className="absolute left-3 top-3 font-bold text-fg/70 [writing-mode:vertical-rl] text-lg tracking-[0.3em]"
        >
          AIエンジニア
        </span>
      </div>

      <div className="relative flex flex-col justify-center p-6 md:p-10">
        <h1 className="font-manga leading-[0.88] tracking-wide">
          <span className="block text-[clamp(2.6rem,7vw,5rem)]">{first}</span>
          <span className="block text-[clamp(2.6rem,7vw,5rem)]">{rest.slice(0, -1).join(' ')}</span>
          <span className="block text-[clamp(3.6rem,11vw,7.5rem)] text-manga [text-shadow:4px_4px_0_var(--color-fg)]">{rest.at(-1)}</span>
        </h1>
        <p className="mt-4 inline-block -rotate-2 self-start bg-fg px-4 py-1.5 font-manga text-2xl tracking-wider text-paper">
          {m.role} · ESPRIT
        </p>
        <p className="bubble mt-6 self-start px-5 py-3 text-base font-bold md:text-lg">
          {m.bubble} <span className="text-manga">{c.ui.hero.from} {c.availability.start}</span>
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href="#projects" className="ink-sm ink-press inline-flex items-center gap-2 bg-manga px-5 py-3 font-bold text-white">
            {m.cta} <ArrowDown className="h-4 w-4" />
          </a>
          <button type="button" onClick={onOpenResume} className="ink-sm ink-press inline-flex items-center gap-2 bg-surface px-5 py-3 font-bold cursor-pointer">
            <FileText className="h-4 w-4" /> {c.ui.resume}
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-fg/75">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" /> {c.location}
          </span>
          <a href={`mailto:${PERSONAL_INFO.email}`} className="inline-flex items-center gap-1.5 hover:text-manga">
            <Mail className="h-4 w-4" /> {c.ui.hero.email}
          </a>
          <a href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-manga">
            <Linkedin className="h-4 w-4" /> LinkedIn
          </a>
          <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-manga">
            <Github className="h-4 w-4" /> GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Chapters and panels ---------- */

function Chapter({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  const { c } = useLang();
  return (
    <section id={id} className="scroll-mt-20 pt-16 md:pt-20">
      <div className="mb-7 flex items-end gap-4">
        <span className="bg-fg px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-paper">
          {c.manga.chapter} {two(n)}
        </span>
        <h2 className="font-manga text-5xl leading-none tracking-wide md:text-6xl">{title}</h2>
        <span className="mb-2 hidden h-[6px] flex-1 -skew-x-12 bg-manga sm:block" />
      </div>
      {children}
    </section>
  );
}

function Panels({ projects, spans, start = 0 }: { projects: Project[]; spans: string[]; start?: number }) {
  const { c } = useLang();
  return (
    <div className="grid gap-4 md:grid-cols-6 md:gap-5">
      {projects.map((p, i) => {
        const big = spans[i]?.includes('col-span-4') || spans[i]?.includes('col-span-6');
        return (
          <Reveal key={p.id} delay={(i % 3) * 0.05} className={`ink ink-press relative flex flex-col overflow-hidden bg-surface p-5 md:p-6 ${spans[i] ?? 'md:col-span-3'}`}>
            {big && <div className="speedlines pointer-events-none absolute inset-0 text-fg/[0.06]" />}
            {p.badge && (
              <span className="absolute right-3 top-3 rotate-6 border-2 border-fg bg-sticker px-2.5 py-0.5 font-manga text-base tracking-wide text-ink">
                {p.badge}
              </span>
            )}
            <div className="relative flex flex-1 flex-col">
              <p className="flex items-center gap-2 font-mono text-[11px] font-bold">
                <span className="bg-manga px-1.5 py-0.5 text-white">EP.{two(start + i + 1)}</span>
                <span className="text-fg/60">{p.year}</span>
              </p>
              <h3 className={`mt-3 font-manga leading-[0.95] tracking-wide ${big ? 'text-4xl md:text-5xl' : 'text-3xl'}`}>{p.title}</h3>
              <p className="mt-2 font-semibold text-fg/80">{c.manga.taglines[p.id] ?? p.summary}</p>

              {p.metrics.length > 0 && (
                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {p.metrics.slice(0, big ? 3 : 2).map((mt) => (
                    <div key={mt.label} className="max-w-[9rem]">
                      <dd className="font-manga text-3xl leading-none text-manga">{mt.value}</dd>
                      <dt className="mt-1 text-[11px] font-semibold leading-tight text-fg/65">{mt.label}</dt>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-auto pt-5">
                <ul className="flex flex-wrap gap-1.5">
                  {p.stack.slice(0, big ? 6 : 4).map((s) => (
                    <li key={s} className="border-2 border-fg px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {s}
                    </li>
                  ))}
                </ul>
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
                          className="ink-sm ink-press inline-flex items-center gap-2 bg-fg px-3 py-1.5 text-sm font-bold text-paper"
                        >
                          <Icon className="h-4 w-4" /> {l.label}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

function Btn({ href, icon, children, primary }: { href: string; icon: ReactNode; children: ReactNode; primary?: boolean }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={`ink-sm ink-press inline-flex items-center justify-center gap-2 px-5 py-3 font-bold ${primary ? 'bg-manga text-white' : 'bg-surface'}`}
    >
      {icon} {children}
    </a>
  );
}
