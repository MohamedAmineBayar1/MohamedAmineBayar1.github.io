import { ArrowRight, ArrowUp, Github, Linkedin } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { useContent } from '../i18n';
import { Reveal } from '../components/ui';

interface Props {
  onOpenResume: () => void;
  onContact: () => void;
}

/** Wide dark call-to-action card, then the footer. */
export default function Contact({ onOpenResume, onContact }: Props) {
  const c = useContent();
  const s = c.simple;
  const year = new Date().getFullYear();

  return (
    <>
      <section id="contact" className="scroll-mt-28 pt-24">
        <Reveal className="card relative overflow-hidden !border-transparent !bg-[#111318] p-8 text-white md:p-14 dark:!border-hair dark:!bg-card">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl"
          />
          <p className="relative text-sm text-white/60">{c.ui.contact.eyebrow}</p>
          <h2 className="relative mt-3 max-w-2xl text-4xl leading-[1.1] font-semibold tracking-tight md:text-[52px]">
            {s.contactTitle}
          </h2>
          <p className="relative mt-5 max-w-xl text-lg leading-relaxed text-white/70">{c.ui.contact.body}</p>
          <div className="relative mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onContact}
              className="focus-ring group inline-flex h-12 cursor-pointer items-center gap-3 rounded-xl bg-white pr-2 pl-5 font-medium text-[#111318] transition-transform hover:-translate-y-0.5"
            >
              {s.writeToMe}
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-white">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenResume}
              className="focus-ring inline-flex h-12 cursor-pointer items-center rounded-xl border border-white/20 px-5 font-medium transition-colors hover:border-white/50"
            >
              {s.viewCv}
            </button>
            <a
              href={PERSONAL_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="focus-ring grid h-12 w-12 place-items-center rounded-xl border border-white/20 transition-colors hover:border-white/50"
            >
              <Linkedin className="h-5 w-5" />
            </a>
            <a
              href={PERSONAL_INFO.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="focus-ring grid h-12 w-12 place-items-center rounded-xl border border-white/20 transition-colors hover:border-white/50"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>
        </Reveal>
      </section>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 px-2 text-sm text-subtle">
        <p>
          © {year} {PERSONAL_INFO.name}
        </p>
        <a href="#home" className="focus-ring inline-flex items-center gap-1.5 rounded-full hover:text-txt">
          {c.ui.footer.backToTop} <ArrowUp className="h-4 w-4" />
        </a>
      </footer>
    </>
  );
}
