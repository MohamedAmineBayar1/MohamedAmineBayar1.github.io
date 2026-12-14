import { CORE_SKILLS, EDUCATION_LIST, SKILL_CATEGORIES } from '../data/portfolioData';
import { Reveal, SectionHeader, Tag } from './ui';

export default function Skills() {
  return (
    <section id="skills" className="bg-surface px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="04"
          eyebrow="Toolkit"
          title="Skills & education"
          intro={
            <>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-cobalt" /> Highlighted
              </span>{' '}
              tools are the ones I've used most in shipped projects.
            </>
          }
        />

        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {SKILL_CATEGORIES.map((c, i) => (
            <Reveal key={c.title} delay={(i % 2) * 0.06}>
              <h3 className="mb-4 border-b border-line pb-3 font-sans text-sm font-semibold uppercase tracking-wider text-fg">
                {c.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {c.skills.map((s) => (
                  <Tag key={s} strong={CORE_SKILLS.has(s)}>
                    {s}
                  </Tag>
                ))}
              </div>
            </Reveal>
          ))}
        </div>

        <div id="education" className="mt-20 grid scroll-mt-24 gap-6 md:grid-cols-2">
          {EDUCATION_LIST.map((e, i) => (
            <Reveal key={e.institution} delay={i * 0.08}>
              <article className="h-full rounded-3xl bg-paper p-7 ring-1 ring-line md:p-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <span className="font-mono text-sm">{e.period}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      i === 0 ? 'bg-lime text-ink' : 'bg-surface text-muted ring-1 ring-line'
                    }`}
                  >
                    {e.status}
                  </span>
                </div>
                <h3 className="text-2xl font-bold tracking-[-0.02em]">{e.degree}</h3>
                <p className="mt-1 text-muted">
                  <span className="font-semibold text-cobalt">{e.institution}</span> · {e.location}
                </p>
                {e.coursework && (
                  <p className="mt-5 text-sm leading-relaxed text-fg/70">
                    <span className="font-semibold text-fg">Coursework: </span>
                    {e.coursework.join(', ')}
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
