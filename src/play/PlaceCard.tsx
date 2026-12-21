import { useEffect, useRef, type ReactNode } from 'react';
import { ExternalLink, Github, Play, X } from 'lucide-react';
import en from '../i18n/en';
import type { Project } from '../types/portfolio';
import { LOOK } from './Hud';
import { EDUCATION, EXPERIENCES, cardSide, placeById } from './places';
import type { PlaceId } from './world';

export function ProjectLinks({ project }: { project: Project }) {
  return project.links?.map((l) => (
    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn bg-white">
      {l.icon === 'github' ? <Github className="h-4 w-4" aria-hidden /> : <ExternalLink className="h-4 w-4" aria-hidden />}
      {l.label}
    </a>
  ));
}

function ProjectBody({ project, action }: { project: Project; action?: ReactNode }) {
  return (
    <>
      <p className="mt-2 text-[1.05rem] leading-relaxed">{project.summary}</p>
      {action}
      <dl className="mt-5 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
        {project.metrics.map((m) => (
          <div key={m.label} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 py-2">
            <dt className="order-2 leading-snug">{m.label}</dt>
            <dd className="font-manga text-[1.7rem] leading-none text-cobalt">{m.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <ProjectLinks project={project} />
      </div>
      <h3 className="mt-6 text-xl">How it was built</h3>
      <ul className="mt-1 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-manga">
        {project.highlights.map((h) => <li key={h}>{h}</li>)}
      </ul>
      <p className="mt-4 text-sm text-muted">{project.stack.join(', ')}</p>
    </>
  );
}

function SchoolBody() {
  return (
    <>
      <h3 className="mt-3 text-xl">Education</h3>
      <ul className="mt-1 space-y-3">
        {EDUCATION.map((e) => (
          <li key={e.degree}>
            <p className="font-semibold">{e.degree}</p>
            <p className="text-muted">{e.institution}, {e.period}</p>
            {e.coursework && <p className="mt-1 leading-relaxed">{en.ui.skills.coursework}{e.coursework.join(', ')}</p>}
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-xl">Internships</h3>
      <ul className="mt-1 space-y-4">
        {EXPERIENCES.map((e) => (
          <li key={e.id}>
            <p className="font-semibold">{e.role}</p>
            <p className="text-muted">{e.company}, {e.period}</p>
            <p className="mt-1 leading-relaxed">{e.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

interface Props {
  id: PlaceId;
  onClose: () => void;
  onPlay: () => void;
}

/** What is inside a building. A side panel on wide screens, a sheet from the bottom on phones. */
export default function PlaceCard({ id, onClose, onPlay }: Props) {
  const place = placeById(id);
  const { icon: Icon, color } = LOOK[id];
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    card.current?.focus();
    if (card.current) card.current.scrollTop = 0;
  }, [id]);

  return (
    <section
      ref={card}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="place-title"
      className={`slide-in panel fixed inset-x-2 bottom-2 z-30 max-h-[68dvh] overflow-y-auto overscroll-contain outline-none sm:inset-x-auto sm:bottom-5 sm:top-24 sm:max-h-none sm:w-[27rem] ${cardSide(id) === 'left' ? 'sm:left-5' : 'sm:right-5'}`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-[3px] border-ink px-4 py-1.5" style={{ background: color }}>
        <p className="flex items-center gap-2 font-semibold"><Icon className="h-5 w-5" aria-hidden /> {place.name}</p>
        <button type="button" onClick={onClose} aria-label="Close and go back to the town" className="-mr-2 grid h-11 w-11 cursor-pointer place-items-center">
          <X className="h-6 w-6" aria-hidden />
        </button>
      </div>
      <div className="p-4 sm:p-5">
        <h2 id="place-title" className="text-3xl leading-tight">{place.project?.title ?? 'Where I learned and worked'}</h2>
        {place.project ? (
          <ProjectBody
            project={place.project}
            action={id === 'er' && (
              <button type="button" className="btn mt-4 w-full bg-sticker text-lg" onClick={onPlay}>
                <Play className="h-5 w-5 fill-current" aria-hidden /> Run the ER for 60 seconds
              </button>
            )}
          />
        ) : <SchoolBody />}
      </div>
    </section>
  );
}
