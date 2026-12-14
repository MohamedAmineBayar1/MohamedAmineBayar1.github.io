import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import type { Project } from '../types/portfolio';
import { Reveal, SectionHeader, Tag } from './ui';

export default function Projects() {
  const featured = PROJECTS.filter((p) => p.featured);
  const others = PROJECTS.filter((p) => !p.featured);

  return (
    <section id="projects" className="bg-surface px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="02"
          eyebrow="Selected work"
          title="Projects"
          intro="Systems I designed and built during internships, from multi-agent LLMs to explainable vision models, each with the numbers it was judged on."
        />

        <div className="space-y-6">
          {featured.map((p, i) => (
            <Reveal key={p.id}>
              <FeaturedCard project={p} index={i + 1} />
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {others.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 0.08}>
              <SmallCard project={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <article id={p.id} className="scroll-mt-24 overflow-hidden rounded-3xl bg-paper ring-1 ring-line">
      <div className="grid lg:grid-cols-12">
        <div className="p-7 md:p-10 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider text-muted">
            <span className="text-cobalt">Case {String(index).padStart(2, '0')}</span>
            <span aria-hidden>·</span>
            <span>{p.context}</span>
            <span aria-hidden>·</span>
            <span>{p.year}</span>
          </div>
          <h3 className="text-3xl font-bold leading-tight tracking-[-0.02em] md:text-4xl">{p.title}</h3>
          <p className="mt-4 text-lg leading-relaxed text-fg/75">{p.summary}</p>

          <ul className="mt-6 space-y-3">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[15px] leading-relaxed text-fg/80">
                <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-cobalt" />
                {h}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
          <ProjectLinks project={p} />
        </div>

        <div className="flex flex-col justify-between gap-8 bg-brand p-7 text-white md:p-10 lg:col-span-5">
          {p.flow && <Flow steps={p.flow} />}
          <dl className="grid grid-cols-3 gap-4 border-t border-white/20 pt-6">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dd className="font-display text-2xl font-bold text-lime md:text-3xl">{m.value}</dd>
                <dt className="mt-1 text-xs leading-snug text-white/70">{m.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  );
}

/** Vertical pipeline diagram: the system at a glance. */
function Flow({ steps }: { steps: string[] }) {
  return (
    <div>
      <p className="mb-4 font-mono text-xs uppercase tracking-wider text-white/60">How it works</p>
      <ol className="relative space-y-3">
        {steps.map((s, i) => (
          <li key={s} className="relative flex items-center gap-3">
            {i < steps.length - 1 && (
              <span className="absolute left-[15px] top-8 h-3 w-px bg-white/30" aria-hidden />
            )}
            <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/10 font-mono text-xs ring-1 ring-white/25">
              {i + 1}
            </span>
            <span
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium ${
                i === steps.length - 1 ? 'bg-lime text-ink' : 'bg-white/10 ring-1 ring-white/15'
              }`}
            >
              {s}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SmallCard({ project: p }: { project: Project }) {
  return (
    <article
      id={p.id}
      className="flex h-full scroll-mt-24 flex-col rounded-3xl bg-paper p-7 ring-1 ring-line transition hover:ring-cobalt/40 md:p-8"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">
          {p.context} · {p.year}
        </p>
      </div>
      <h3 className="text-2xl font-bold leading-tight tracking-[-0.02em]">{p.title}</h3>
      <p className="mt-3 leading-relaxed text-fg/75">{p.summary}</p>
      <ul className="mt-4 space-y-2">
        {p.highlights.map((h) => (
          <li key={h} className="flex gap-3 text-sm leading-relaxed text-fg/75">
            <ArrowRight className="mt-0.5 h-4 w-4 flex-none text-cobalt" />
            {h}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <div className="mb-5 flex items-baseline gap-3 border-t border-line pt-5">
          <span className="font-display text-3xl font-bold text-cobalt">{p.metrics[0].value}</span>
          <span className="text-sm text-muted">{p.metrics[0].label}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
        </div>
        <ProjectLinks project={p} />
      </div>
    </article>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  if (!project.links?.length) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-4">
      {project.links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-cobalt underline-offset-4 hover:underline"
        >
          {l.label} <ArrowUpRight className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
