import { ArrowUpRight } from 'lucide-react';
import { EXPERIENCES, PROJECTS } from '../data/portfolioData';
import { Reveal, SectionHeader } from './ui';

export default function Experience() {
  return (
    <section id="experience" className="bg-surface px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="04"
          eyebrow="Experience"
          title="Where I've worked"
          intro="Four internships: two in AI engineering, two shipping business software to real users."
        />

        <ol className="border-t border-fg">
          {EXPERIENCES.map((e, i) => {
            const projects = PROJECTS.filter((p) => e.projectIds.includes(p.id));
            return (
              <Reveal key={e.id} delay={i * 0.04}>
                <li className="grid gap-4 border-b border-line py-8 md:grid-cols-12 md:gap-8 md:py-10">
                  <div className="md:col-span-3">
                    <p className="font-mono text-sm text-fg">{e.period}</p>
                    <p className="mt-1 font-mono text-xs text-muted">{e.type}</p>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="text-2xl font-bold tracking-[-0.02em] md:text-3xl">
                      {e.role} <span className="text-cobalt">· {e.company}</span>
                    </h3>
                    <p className="mt-1 text-sm text-muted">{e.location}</p>
                    <p className="mt-4 max-w-2xl leading-relaxed text-fg/80">{e.summary}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <p className="font-mono text-xs text-muted">{e.technologies.join(' · ')}</p>
                    </div>
                    {projects.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                        {projects.map((p) => (
                          <a
                            key={p.id}
                            href={`#${p.id}`}
                            className="inline-flex items-center gap-1 text-sm font-semibold text-cobalt underline-offset-4 hover:underline"
                          >
                            {p.title} <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
