import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, FileText, Github, Minus, Moon, Play, Plus, RotateCcw, Search, Sun, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { LangProvider, useLang, type Lang } from '../i18n';
import { useTheme } from '../useTheme';
import type { EducationItem, ExperienceItem, Project } from '../types/portfolio';
import { buildGraph, searchGraph, TOPICS, WORLD_SCALE, type LatentNode, type NodeKind, type Topic, type Vec3 } from './graph';
import { LatentScene } from './scene';

export default function LabApp() {
  return (
    <LangProvider title={(c) => `Mohamed Amine Bayar · ${c.lab.title}`}>
      <Lab />
    </LangProvider>
  );
}

const TOPIC_QUERY: Record<Topic, string> = {
  agents: 'agents',
  retrieval: 'rag',
  vision: 'vision',
  mlops: 'mlops',
  software: 'web',
  core: 'python',
};

function KindMark({ kind, color, size = 10 }: { kind: NodeKind; color: string; size?: number }) {
  const s = size;
  if (kind === 'experience')
    return <span className="inline-block flex-none rotate-45" style={{ width: s * 0.8, height: s * 0.8, background: color }} />;
  if (kind === 'education') return <span className="inline-block flex-none" style={{ width: s, height: s, background: color }} />;
  if (kind === 'project')
    return (
      <span
        className="inline-block flex-none rounded-full"
        style={{ width: s, height: s, background: color, boxShadow: `0 0 0 2px var(--color-paper), 0 0 0 3.5px ${color}` }}
      />
    );
  return <span className="inline-block flex-none rounded-full" style={{ width: s * 0.7, height: s * 0.7, background: color }} />;
}

function Lab() {
  const { lang, setLang, c } = useLang();
  const t = c.lab;
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<LatentScene | null>(null);
  const [mobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState(reduced);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const nodes = useMemo(() => buildGraph(c, lang), [c, lang]);
  const visible = useMemo(() => (mobile ? nodes.filter((n) => n.essential) : nodes), [nodes, mobile]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const results = useMemo(() => searchGraph(visible, query), [visible, query]);
  const color = (topic: Topic) => (dark ? TOPICS[topic].dark : TOPICS[topic].light);

  // Create the scene once.
  useEffect(() => {
    const scene = new LatentScene(canvasRef.current!, {
      mobile,
      reducedMotion: reduced,
      onHover: setHovered,
      onSelect: setSelected,
    });
    sceneRef.current = scene;
    const timer = window.setTimeout(() => setReady(true), 1800);
    return () => {
      window.clearTimeout(timer);
      scene.destroy();
      sceneRef.current = null;
    };
  }, [mobile, reduced]);

  useEffect(() => {
    const topicLabels = (Object.keys(TOPICS) as Topic[])
      .filter((tp) => tp !== 'core')
      .map((tp) => ({
        topic: tp,
        label: TOPICS[tp].label[lang],
        pos: TOPICS[tp].center.map((v) => v * WORLD_SCALE) as Vec3,
      }));
    sceneRef.current?.setNodes(nodes, topicLabels);
  }, [nodes, lang]);

  useEffect(() => sceneRef.current?.setTheme(dark), [dark]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const ids = results.map((r) => r.node.id);
    scene.setHighlight(query ? ids : null);
    if (!selected) scene.flyTo(query ? ids : []);
  }, [results, query]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setSelected(selected);
    const n = selected ? byId.get(selected) : null;
    if (n) scene.flyTo([n.id, ...n.related]);
    else scene.flyTo(query ? results.map((r) => r.node.id) : []);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selected) setSelected(null);
      else setQuery('');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const selectedNode = selected ? byId.get(selected) ?? null : null;
  const hoveredNode = hovered && hovered !== selected ? byId.get(hovered) ?? null : null;

  const iconBtn =
    'grid h-9 w-9 place-items-center rounded-full ring-1 ring-line bg-surface/70 backdrop-blur text-fg hover:ring-cobalt transition cursor-pointer';

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-paper text-fg dark:bg-[#06070b]">
      {/* Soft background light */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: dark
            ? 'radial-gradient(ellipse 70% 60% at 55% 45%, rgba(10,42,134,0.45), transparent 70%)'
            : 'radial-gradient(ellipse 70% 60% at 55% 45%, rgba(5,83,245,0.09), transparent 70%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full cursor-grab touch-none" aria-hidden />

      {/* Loading caption during the opening animation */}
      <div
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
      >
        <p className="font-mono text-sm tracking-wider text-muted">{t.loading}</p>
      </div>

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-4 md:p-6">
        <a href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-sm font-extrabold text-ink">AB</span>
          <span className="hidden sm:inline">{PERSONAL_INFO.shortName}</span>
        </a>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={c.ui.language} className="flex h-9 items-center rounded-full bg-surface/70 p-0.5 ring-1 ring-line backdrop-blur">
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

      {/* Intro */}
      <div
        className={`pointer-events-none absolute left-4 top-20 z-10 max-w-sm transition-opacity duration-300 md:left-6 md:top-24 ${
          mobile && selected ? 'opacity-0' : ''
        }`}
      >
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-surface/70 px-3 py-1 text-xs ring-1 ring-line backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-lime ring-1 ring-ink/20" />
          {c.availability.headline} · {c.ui.hero.from} {c.availability.start}
        </p>
        <h1 className="text-3xl font-bold leading-none tracking-[-0.03em] md:text-5xl">{PERSONAL_INFO.name}</h1>
        <p className="mt-2 font-mono text-sm text-cobalt">{t.title}</p>
        {!mobile && <p className="mt-3 text-sm leading-relaxed text-muted">{t.intro}</p>}
      </div>

      {/* Legend (desktop) */}
      {!mobile && (
        <div className="absolute bottom-6 left-6 z-10 hidden max-w-[15rem] space-y-3 lg:block">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">{t.legend}</p>
            <div className="flex flex-col items-start gap-1">
              {(Object.keys(TOPICS) as Topic[]).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setQuery(TOPIC_QUERY[tp]);
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-1 py-0.5 text-sm text-fg/80 transition hover:text-fg cursor-pointer"
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: color(tp) }} />
                  {TOPICS[tp].label[lang]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            {(['project', 'experience', 'education', 'skill'] as NodeKind[]).map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <KindMark kind={k} color={dark ? '#e9ebf0' : '#5b6170'} size={9} />
                {t.kinds[k]}
              </span>
            ))}
          </div>
          <p className="text-[11px] leading-snug text-muted/80">{t.note}</p>
        </div>
      )}

      {/* Zoom controls + hint */}
      <div className="absolute bottom-6 right-6 z-10 hidden flex-col items-end gap-2 md:flex">
        <div className="flex gap-2">
          <button type="button" className={iconBtn} onClick={() => sceneRef.current?.zoom(0.8)} aria-label={t.zoomIn} title={t.zoomIn}>
            <Plus className="h-4 w-4" />
          </button>
          <button type="button" className={iconBtn} onClick={() => sceneRef.current?.zoom(1.25)} aria-label={t.zoomOut} title={t.zoomOut}>
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={iconBtn}
            onClick={() => {
              setSelected(null);
              setQuery('');
              sceneRef.current?.flyTo([]);
            }}
            aria-label={t.reset}
            title={t.reset}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        <p className="hidden font-mono text-[11px] text-muted lg:block">{t.hintDesktop}</p>
      </div>

      {/* Hover tooltip (desktop) */}
      {hoveredNode && !mobile && (
        <div className="pointer-events-none absolute left-1/2 top-6 z-10 hidden -translate-x-1/2 rounded-full bg-surface/90 px-4 py-1.5 text-sm ring-1 ring-line backdrop-blur lg:block">
          <span className="mr-2 font-mono text-xs uppercase text-muted">{t.kinds[hoveredNode.kind]}</span>
          {hoveredNode.label}
        </div>
      )}

      {/* Search */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-5 md:bottom-6 md:pb-0">
        <div className="mx-auto w-full max-w-xl">
          {query && (
            <div className="mb-2 rounded-2xl bg-surface/85 p-2 ring-1 ring-line backdrop-blur">
              <p className="px-2 pb-1 pt-1 font-mono text-[11px] uppercase tracking-wider text-muted">
                {results.length ? t.results : t.noResults}
              </p>
              <div className={mobile ? 'grid max-h-[8.5rem] gap-0.5 overflow-y-auto' : 'grid gap-0.5'}>
                {results.map(({ node }) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelected(node.id)}
                    className={`flex min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition hover:bg-paper cursor-pointer ${
                      selected === node.id ? 'bg-paper' : ''
                    }`}
                  >
                    <KindMark kind={node.kind} color={color(node.topic)} />
                    <span className="truncate font-medium">{node.label}</span>
                    {!mobile && <span className="ml-auto flex-none font-mono text-[11px] text-muted">{t.kinds[node.kind]}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-3 rounded-full bg-surface/90 px-5 py-3.5 shadow-lg shadow-black/5 ring-1 ring-line backdrop-blur focus-within:ring-2 focus-within:ring-cobalt">
            <Search className="h-5 w-5 flex-none text-cobalt" />
            <span className="sr-only">{t.searchLabel}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
              spellCheck={false}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t.close} className="text-muted hover:text-fg cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
            {t.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSelected(null);
                  setQuery(s);
                }}
                className="rounded-full bg-surface/70 px-3 py-1 font-mono text-xs text-fg/80 ring-1 ring-line backdrop-blur transition hover:text-cobalt hover:ring-cobalt cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
          {mobile && <p className="mt-2 text-center font-mono text-[11px] text-muted">{t.hintMobile}</p>}
        </div>
      </div>

      {/* Details panel */}
      {selectedNode && (
        <Details
          node={selectedNode}
          byId={byId}
          color={color}
          mobile={mobile}
          onSelect={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function Details({
  node,
  byId,
  color,
  mobile,
  onSelect,
  onClose,
}: {
  node: LatentNode;
  byId: Map<string, LatentNode>;
  color: (t: Topic) => string;
  mobile: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { lang, c } = useLang();
  const t = c.lab;
  const related = node.related.map((id) => byId.get(id)).filter(Boolean) as LatentNode[];
  const relSkills = related.filter((n) => n.kind === 'skill');
  const relItems = related.filter((n) => n.kind !== 'skill');
  const accent = color(node.topic);

  const Chip = ({ n }: { n: LatentNode }) => (
    <button
      type="button"
      onClick={() => onSelect(n.id)}
      className="inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-left text-xs font-medium ring-1 ring-line transition hover:ring-cobalt cursor-pointer"
    >
      <KindMark kind={n.kind} color={color(n.topic)} size={8} />
      {n.label}
    </button>
  );

  let body: React.ReactNode = null;
  if (node.kind === 'project') {
    const p = node.data as Project;
    body = (
      <>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {p.context} · {p.year}
        </p>
        <h2 className="mt-1 text-2xl font-bold leading-tight tracking-[-0.02em]">{p.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-fg/80">{p.summary}</p>
        <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-line py-3">
          {p.metrics.slice(0, 3).map((m) => (
            <div key={m.label}>
              <dd className="font-display text-lg font-bold" style={{ color: accent }}>
                {m.value}
              </dd>
              <dt className="text-[11px] leading-snug text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
        {relSkills.length > 0 && <Section title={t.skillsUsed}>{relSkills.map((n) => <Chip key={n.id} n={n} />)}</Section>}
        {relItems.length > 0 && <Section title={t.kinds.experience}>{relItems.map((n) => <Chip key={n.id} n={n} />)}</Section>}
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
      </>
    );
  } else if (node.kind === 'experience') {
    const e = node.data as ExperienceItem;
    body = (
      <>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {e.period} · {e.type}
        </p>
        <h2 className="mt-1 text-2xl font-bold leading-tight tracking-[-0.02em]">{e.role}</h2>
        <p className="mt-1 text-sm font-semibold" style={{ color: accent }}>
          {e.company} · <span className="font-normal text-muted">{e.location}</span>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg/80">{e.summary}</p>
        {relItems.length > 0 && <Section title={t.projects}>{relItems.map((n) => <Chip key={n.id} n={n} />)}</Section>}
        {relSkills.length > 0 && <Section title={t.skillsUsed}>{relSkills.map((n) => <Chip key={n.id} n={n} />)}</Section>}
      </>
    );
  } else if (node.kind === 'education') {
    const ed = node.data as EducationItem;
    body = (
      <>
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {ed.period} · {ed.status}
        </p>
        <h2 className="mt-1 text-2xl font-bold leading-tight tracking-[-0.02em]">{ed.degree}</h2>
        <p className="mt-1 text-sm font-semibold" style={{ color: accent }}>
          {ed.institution} · <span className="font-normal text-muted">{ed.location}</span>
        </p>
        {ed.coursework && (
          <Section title={t.coursework}>
            {ed.coursework.map((cw) => (
              <span key={cw} className="rounded-full bg-paper px-3 py-1.5 text-xs ring-1 ring-line">
                {cw}
              </span>
            ))}
          </Section>
        )}
        {relSkills.length > 0 && <Section title={t.skillsUsed}>{relSkills.map((n) => <Chip key={n.id} n={n} />)}</Section>}
      </>
    );
  } else {
    body = (
      <>
        <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: accent }}>
          {t.kinds.skill} · {TOPICS[node.topic].label[lang]}
        </p>
        <h2 className="mt-1 text-2xl font-bold leading-tight tracking-[-0.02em]">{node.label}</h2>
        {relItems.length > 0 && <Section title={t.usedIn}>{relItems.map((n) => <Chip key={n.id} n={n} />)}</Section>}
      </>
    );
  }

  return (
    <aside
      className={
        mobile
          ? 'absolute inset-x-0 bottom-0 z-30 max-h-[62svh] overflow-y-auto rounded-t-3xl bg-surface p-6 pt-5 shadow-2xl ring-1 ring-line'
          : 'absolute right-6 top-20 z-30 max-h-[calc(100svh-7rem)] w-[360px] overflow-y-auto rounded-3xl bg-surface/95 p-6 shadow-2xl ring-1 ring-line backdrop-blur'
      }
      aria-live="polite"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
          <KindMark kind={node.kind} color={accent} size={9} />
          {t.kinds[node.kind]}
        </span>
        <button type="button" onClick={onClose} aria-label={t.close} className="rounded-full p-1.5 text-muted hover:bg-paper hover:text-fg cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      </div>
      {body}
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">{title}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
