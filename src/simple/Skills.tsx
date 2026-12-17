import { CORE_SKILLS } from '../data/portfolioData';
import { useContent } from '../i18n';
import { Reveal } from '../components/ui';
import SectionHead from './SectionHead';

/** Skill categories, then education and languages side by side. */
export default function Skills() {
  const c = useContent();
  const s = c.simple;

  return (
    <section id="skills" className="scroll-mt-28 pt-24">
      <SectionHead pill={s.skillsPill} title={s.skillsTitle} />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.skillCategories.map((cat, i) => (
          <Reveal key={cat.title} delay={(i % 3) * 0.05} className="card p-6">
            <h3 className="text-lg font-semibold tracking-tight">{cat.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {cat.skills.map((skill) => (
                <li
                  key={skill}
                  className={`rounded-full px-3 py-1 text-[13px] ${
                    CORE_SKILLS.has(skill) ? 'bg-accent/10 font-medium text-accent' : 'bg-page'
                  }`}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Reveal className="card p-6">
          <h3 className="text-lg font-semibold tracking-tight">{s.educationTitle}</h3>
          <ul className="mt-4 divide-y divide-hair">
            {c.education.map((ed) => (
              <li key={ed.institution} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="font-medium">{ed.degree}</p>
                  <p className="text-sm text-subtle">
                    {ed.institution} · {ed.location}
                  </p>
                </div>
                <span className="font-mono text-sm text-subtle">{ed.period}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.05} className="card p-6">
          <h3 className="text-lg font-semibold tracking-tight">{s.languagesTitle}</h3>
          <ul className="mt-4 space-y-3">
            {c.languages.map((l) => (
              <li key={l.name} className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{l.name}</span>
                <span className="text-right text-sm text-subtle">{l.level}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
