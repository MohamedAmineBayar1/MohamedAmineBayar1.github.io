import { ArrowUpRight, Github, Play } from 'lucide-react';
import type { Link, Project } from '../types/portfolio';
import { coverMetric } from './model';

/** Cover backgrounds, cycled by position. There are no screenshots yet. */
const COVERS = [
  'bg-[radial-gradient(120%_90%_at_20%_10%,#3a1410_0%,#111318_60%)]',
  'bg-[radial-gradient(120%_90%_at_80%_0%,#c2410c_0%,#7c2d12_45%,#1c1917_100%)]',
  'bg-[radial-gradient(120%_90%_at_10%_100%,#1e3a8a_0%,#0f172a_65%)]',
  'bg-[radial-gradient(120%_90%_at_90%_90%,#ef3b2d_0%,#7f1d1d_50%,#111318_100%)]',
  'bg-[radial-gradient(120%_90%_at_0%_0%,#334155_0%,#0b0d12_70%)]',
  'bg-[radial-gradient(120%_90%_at_100%_0%,#a16207_0%,#422006_50%,#111318_100%)]',
];

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const metric = coverMetric(project);
  const rest = project.metrics.slice(1, 3);
  const links = project.links ?? [];

  return (
    <article className="card group flex h-full flex-col p-2.5">
      <header className="flex items-start justify-between gap-4 px-3 pt-3 pb-3.5">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold tracking-tight">{project.title}</h3>
          <p className="mt-0.5 text-sm text-subtle">{project.badge ?? project.context}</p>
        </div>
        <span className="shrink-0 pt-1 font-mono text-sm text-subtle">/{project.year}</span>
      </header>

      <div
        className={`relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-[18px] p-6 text-white md:p-7 ${COVERS[index % COVERS.length]}`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]"
        />
        <p className="relative max-w-[85%] text-2xl leading-tight font-semibold tracking-tight transition-transform duration-500 group-hover:-translate-y-0.5 md:text-[28px]">
          {project.title}
        </p>
        {metric && (
          <div className="relative">
            <p className="text-4xl font-semibold tracking-tight md:text-5xl">{metric.value}</p>
            <p className="mt-1 text-sm text-white/70">{metric.label}</p>
          </div>
        )}
        <ul className="relative flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <li key={tech} className="rounded-full bg-white/12 px-2.5 py-1 text-xs backdrop-blur-sm">
              {tech}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
        <p className="leading-relaxed text-subtle">{project.summary}</p>

        {rest.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-3">
            {rest.map((m) => (
              <div key={m.label} className="rounded-2xl bg-page px-4 py-3">
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-lg font-semibold tracking-tight">{m.value}</dd>
                <dd className="text-xs leading-snug text-subtle">{m.label}</dd>
              </div>
            ))}
          </dl>
        )}

        {links.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            {links.map((link) => (
              <ProjectLink key={link.href} link={link} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function ProjectLink({ link }: { link: Link }) {
  const Icon = link.icon === 'github' ? Github : link.icon === 'play' ? Play : ArrowUpRight;
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl border border-hair px-4 text-sm font-medium transition-colors hover:border-txt/30"
    >
      <Icon className="h-4 w-4" />
      {link.label}
    </a>
  );
}
