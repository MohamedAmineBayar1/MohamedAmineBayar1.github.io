import { Github } from 'lucide-react';
import { useContent } from '../i18n';
import { Reveal } from '../components/ui';
import SectionHead from './SectionHead';
import { experienceRepos } from './model';

/** One card per role: period, role, company, summary and technologies. */
export default function Experience() {
  const c = useContent();

  return (
    <section id="experience" className="scroll-mt-28 pt-24">
      <SectionHead pill={c.simple.experiencePill} title={c.simple.experienceTitle} />
      <div className="mx-auto mt-12 grid max-w-4xl gap-4">
        {c.experiences.map((e, i) => (
          <Reveal key={e.id} delay={i * 0.04}>
            <article className="card grid gap-3 p-6 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8 md:p-7">
              <div>
                <p className="font-mono text-sm text-subtle">{e.period}</p>
                <p className="mt-1 text-sm text-subtle">{e.type}</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{e.role}</h3>
                <p className="mt-0.5 font-medium text-accent">
                  {e.company} <span className="font-normal text-subtle">· {e.location}</span>
                </p>
                <p className="mt-3 leading-relaxed text-subtle">{e.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {e.technologies.map((t) => (
                    <li key={t} className="rounded-full bg-page px-3 py-1 text-xs">
                      {t}
                    </li>
                  ))}
                </ul>
                {experienceRepos(c, e).map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-hair px-4 text-sm font-medium transition-colors hover:border-txt/30"
                  >
                    <Github className="h-4 w-4" />
                    {link.label}
                    <span className="font-mono text-xs text-subtle">{link.href.split('/').pop()}</span>
                  </a>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
