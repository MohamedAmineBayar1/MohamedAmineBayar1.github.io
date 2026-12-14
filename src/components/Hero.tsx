import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { AVAILABILITY, HERO_STATS, PERSONAL_INFO } from '../data/portfolioData';

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero({ onOpenResume }: { onOpenResume: () => void }) {
  return (
    <section id="top" className="relative overflow-hidden bg-brand text-white">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl items-start gap-8 px-5 pt-20 md:px-8 md:pt-24 lg:grid-cols-12 lg:gap-12">
        {/* Copy */}
        <motion.div
          className="pb-12 lg:col-span-7 lg:pb-16 lg:pt-4"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          <a
            href="#contact"
            className="mb-8 inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pl-2 pr-4 text-sm ring-1 ring-white/20 transition hover:bg-white/15"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
            </span>
            {AVAILABILITY.headline} · from {AVAILABILITY.start}
          </a>

          <p className="mb-4 font-mono text-sm text-white/70">
            {PERSONAL_INFO.name} — {PERSONAL_INFO.role} @ {PERSONAL_INFO.school}
          </p>

          <h1 className="text-[2.6rem] font-bold leading-[0.95] tracking-[-0.035em] sm:text-6xl xl:text-7xl">
            I build AI systems that <span className="text-lime">reason</span>, <span className="text-lime">explain</span>{' '}
            and hold up in the real world.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
            Multi-agent LLM pipelines with LangGraph, retrieval-augmented assistants and explainable computer vision,
            built around real constraints and measured by real results.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3.5 font-semibold text-ink transition hover:bg-white"
            >
              See my projects
              <ArrowDown className="h-4 w-4 transition group-hover:translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold ring-1 ring-white/40 transition hover:bg-white/10 cursor-pointer"
            >
              Résumé <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {PERSONAL_INFO.location}
            </span>
            <a href={`mailto:${PERSONAL_INFO.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail className="h-4 w-4" /> Email
            </a>
            <a
              href={PERSONAL_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            {PERSONAL_INFO.githubUrl && (
              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <Github className="h-4 w-4" /> GitHub
              </a>
            )}
          </div>
        </motion.div>

        {/* Portrait */}
        {/* Sized from the viewport height so the whole portrait is visible on load, without scrolling. */}
        <motion.div
          className="relative order-first mx-auto w-full max-w-md lg:order-none lg:col-span-5 lg:max-w-none"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
        >
          <div className="relative mx-auto h-[min(40svh,360px)] w-[min(100%,calc(min(40svh,360px)*0.82))] overflow-hidden rounded-[2rem] bg-brand-deep ring-1 ring-white/15 lg:h-[clamp(360px,calc(100svh-8.5rem),640px)] lg:w-full">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgb(198_255_61/0.45),transparent_58%)]" aria-hidden />
            <img
              src={PERSONAL_INFO.avatarSrc}
              alt={`Illustrated portrait of ${PERSONAL_INFO.name}`}
              className="absolute bottom-0 left-1/2 h-[94%] w-auto max-w-none -translate-x-1/2 select-none"
              draggable={false}
            />
          </div>
          <FloatingChip className="-left-4 top-[40%]">LangGraph agents</FloatingChip>
          <FloatingChip className="-right-3 top-[14%]">RAG · FAISS</FloatingChip>
          <FloatingChip className="-right-3 top-[70%]">Grad-CAM · SHAP</FloatingChip>
        </motion.div>
      </div>

      {/* Impact strip */}
      <div className="relative border-t border-white/15 bg-brand-deep/60">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 px-5 md:grid-cols-4 md:px-8">
          {HERO_STATS.map((s, i) => (
            <div
              key={s.label}
              className={`py-6 md:py-8 ${i % 2 === 1 ? 'pl-5 md:pl-8' : 'pr-5'} ${
                i > 0 ? 'md:border-l md:border-white/15 md:pl-8' : ''
              } ${i >= 2 ? 'border-t border-white/15 md:border-t-0' : ''}`}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-3xl font-bold tracking-tight text-lime md:text-4xl">{s.value}</dd>
              <dd className="mt-1.5 text-sm leading-snug text-white/70">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function FloatingChip({ children, className }: { children: string; className: string }) {
  return (
    <span
      className={`absolute hidden lg:inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 font-mono text-xs font-medium text-ink shadow-xl shadow-black/20 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
      {children}
    </span>
  );
}
