import { ABOUT, AVAILABILITY, SPOKEN_LANGUAGES } from '../data/portfolioData';
import { Reveal, SectionHeader } from './ui';

export default function About() {
  const rows = [
    { k: 'Looking for', v: AVAILABILITY.roles },
    { k: 'Duration', v: AVAILABILITY.duration },
    { k: 'Start', v: AVAILABILITY.start },
    { k: 'Where', v: AVAILABILITY.workMode },
    { k: 'Languages', v: SPOKEN_LANGUAGES.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(', ') },
  ];

  return (
    <section id="about" className="px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader index="01" eyebrow="About" title={<>A developer who moved into AI, not away from software.</>} />

        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="space-y-6 text-lg leading-relaxed text-fg/80 lg:col-span-7">
            {ABOUT.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="rounded-3xl bg-ink p-7 text-white md:p-8 dark:bg-surface dark:ring-1 dark:ring-line">
              <div className="mb-6 flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                <h3 className="font-display text-xl font-semibold">What I'm looking for</h3>
              </div>
              <dl className="divide-y divide-white/10">
                {rows.map((r) => (
                  <div key={r.k} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3.5 text-sm">
                    <dt className="font-mono text-xs uppercase tracking-wider text-white/50 pt-0.5">{r.k}</dt>
                    <dd className="text-white/90 leading-relaxed">{r.v}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#contact"
                className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-lime py-3 font-semibold text-ink transition hover:bg-white"
              >
                Get in touch
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
