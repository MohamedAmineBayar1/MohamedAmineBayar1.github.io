import { ArrowRight, Github, Linkedin, Send } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useContent } from '../i18n';
import { Reveal } from '../components/ui';

const PHOTO = '/assets/amine_orange_hoodie_transparent.png';
const WORKED_WITH = ['ESPRIT', 'WeDo Consult'];

interface Props {
  onOpenResume: () => void;
  onContact: () => void;
}

/** Photo card on the left, introduction card on the right, then the "worked with" strip. */
export default function Hero({ onOpenResume, onContact }: Props) {
  const c = useContent();
  const s = c.simple;

  return (
    <section id="home" className="scroll-mt-28 pt-8 md:pt-12">
      <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,9fr)] md:gap-5">
        <Reveal className="card flex flex-col p-3.5 md:p-4">
          <div className="relative aspect-[4/4.3] overflow-hidden rounded-[18px] bg-gradient-to-b from-[#f1efe9] to-[#e6e3da] dark:from-[#1a1e27] dark:to-[#141821]">
            <img
              src={PHOTO}
              alt={c.ui.hero.portraitAlt}
              className="absolute inset-x-0 bottom-0 mx-auto h-[94%] w-auto object-contain object-bottom"
            />
          </div>
          <div className="flex items-end justify-between gap-3 px-2 pt-4 pb-1">
            <div>
              <p className="text-2xl font-semibold tracking-tight md:text-[28px]">{PERSONAL_INFO.shortName}</p>
              <p className="mt-0.5 text-subtle">{s.role.charAt(0).toUpperCase() + s.role.slice(1)}</p>
            </div>
            <button
              type="button"
              onClick={onContact}
              aria-label={s.writeToMe}
              title={s.writeToMe}
              className="focus-ring grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border border-hair bg-card transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.06} className="card flex flex-col justify-center p-6 sm:p-8 md:p-10">
          <a
            href="#contact"
            className="focus-ring inline-flex items-center gap-2.5 self-start rounded-full border border-hair py-1.5 pr-1.5 pl-3.5 text-sm transition-colors hover:border-txt/30"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            {s.openTo}
            <span className="grid h-6 w-6 place-items-center rounded-full border border-hair">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </a>

          <h1 className="mt-6 text-[40px] leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-[60px]">
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
              {s.hi}
              <img
                src={PERSONAL_INFO.avatarSrc}
                alt=""
                className="inline-block h-[1.05em] w-[1.05em] rotate-[-4deg] rounded-2xl border-2 border-card bg-[#ffe9dc] object-cover shadow-md"
              />
              {PERSONAL_INFO.shortName}
            </span>
            <span className="mt-1 block">
              {s.iAm} <span className="text-accent">{s.role}</span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-subtle">{c.ui.hero.sub}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenResume}
              className="focus-ring group inline-flex h-12 cursor-pointer items-center gap-3 rounded-xl bg-solid pr-2 pl-5 font-medium text-on-solid shadow-[0_6px_16px_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-0.5"
            >
              {s.viewCv}
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-on-solid/25">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
            <button
              type="button"
              onClick={onContact}
              className="focus-ring inline-flex h-12 cursor-pointer items-center rounded-xl border border-hair px-5 font-medium transition-colors hover:border-txt/30"
            >
              {s.writeToMe}
            </button>
            <div className="ml-1 flex items-center gap-1">
              <IconLink href={PERSONAL_INFO.githubUrl} label="GitHub">
                <Github className="h-5 w-5" />
              </IconLink>
              <IconLink href={PERSONAL_INFO.linkedinUrl} label="LinkedIn">
                <Linkedin className="h-5 w-5" />
              </IconLink>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-subtle">{s.workedWith}:</p>
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-12 gap-y-3">
          {WORKED_WITH.map((name) => (
            <li key={name} className="text-xl font-semibold tracking-tight text-txt/45">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="focus-ring grid h-10 w-10 place-items-center rounded-full text-subtle transition-colors hover:bg-page hover:text-txt"
    >
      {children}
    </a>
  );
}
