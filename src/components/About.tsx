import { useContent } from '../i18n';
import { Reveal, SectionHeader } from './ui';

export default function About() {
  const c = useContent();
  const t = c.ui.about;
  const rows = [
    { k: t.rows.role, v: c.availability.roles },
    { k: t.rows.duration, v: c.availability.duration },
    { k: t.rows.start, v: c.availability.start },
    { k: t.rows.where, v: c.availability.workMode },
    { k: t.rows.languages, v: c.languages.map((l) => `${l.name} (${l.level})`).join(', ') },
  ];

  return (
    <section id="about" className="px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader index="01" eyebrow={t.eyebrow} title={t.title} />

        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="space-y-6 text-lg leading-relaxed text-fg/80 lg:col-span-7">
            {c.about.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-3xl bg-ink p-7 text-white md:p-8 dark:bg-surface dark:ring-1 dark:ring-line">
              <div className="mb-6 flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                <h3 className="font-display text-xl font-semibold">{t.lookingFor}</h3>
              </div>
              <dl className="divide-y divide-white/10">
                {rows.map((r) => (
                  <div key={r.k} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3.5 text-sm">
                    <dt className="pt-0.5 font-mono text-xs uppercase tracking-wider text-white/50">{r.k}</dt>
                    <dd className="leading-relaxed text-white/90">{r.v}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#contact"
                className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-lime py-3 font-semibold text-ink transition hover:bg-white"
              >
                {t.getInTouch}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
