import { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail, Phone } from 'lucide-react';
import { AVAILABILITY, PERSONAL_INFO } from '../data/portfolioData';
import { Reveal } from './ui';

export default function Contact({ onOpenResume }: { onOpenResume: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PERSONAL_INFO.email}`;
    }
  };

  const channels = [
    { icon: Linkedin, label: 'LinkedIn', value: PERSONAL_INFO.linkedin, href: PERSONAL_INFO.linkedinUrl },
    ...(PERSONAL_INFO.githubUrl
      ? [{ icon: Github, label: 'GitHub', value: PERSONAL_INFO.githubUrl.replace(/^https?:\/\//, ''), href: PERSONAL_INFO.githubUrl }]
      : []),
    { icon: Phone, label: 'Phone', value: PERSONAL_INFO.phone, href: PERSONAL_INFO.phoneHref },
  ];

  return (
    <section id="contact" className="bg-ink dark:bg-surface px-5 py-24 text-white md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-lime">05 / Contact</p>
          <h2 className="max-w-4xl text-5xl font-bold leading-[0.95] tracking-[-0.035em] md:text-7xl">
            Need an AI engineering intern from {AVAILABILITY.start}?
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            I'm available for a 6-month end-of-studies internship (PFE). Send me the role and a
            line about your team.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-brand p-7 md:p-9 lg:col-span-7">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-white/60">Email</p>
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="mt-2 block break-all font-display text-2xl font-semibold underline-offset-4 hover:underline md:text-3xl"
              >
                {PERSONAL_INFO.email}
              </a>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent('End-of-studies internship')}`}
                className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-semibold text-ink transition hover:bg-white"
              >
                <Mail className="h-4 w-4" /> Write to me
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-semibold ring-1 ring-white/40 transition hover:bg-white/10 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy address'}
              </button>
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-semibold ring-1 ring-white/40 transition hover:bg-white/10 cursor-pointer"
              >
                <FileText className="h-4 w-4" /> Résumé
              </button>
            </div>
          </div>

          <ul className="divide-y divide-white/10 rounded-3xl ring-1 ring-white/15 lg:col-span-5">
            {channels.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="group flex items-center gap-4 px-6 py-5 transition hover:bg-white/5"
                >
                  <Icon className="h-5 w-5 text-lime" />
                  <span className="flex-1">
                    <span className="block font-mono text-xs uppercase tracking-wider text-white/50">{label}</span>
                    <span className="block text-white/90">{value}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-white/40 transition group-hover:text-white" />
                </a>
              </li>
            ))}
            <li className="px-6 py-5 text-sm text-white/60">Based in {PERSONAL_INFO.location} · {AVAILABILITY.workMode}</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
