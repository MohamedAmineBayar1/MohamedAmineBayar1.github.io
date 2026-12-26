import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import en from '../i18n/en';
import type { cvLink } from './Cv';
import { ITEMS } from './items';
import { track } from '../track';

/** As on the CV, the 2022 internship is left out. */
const JOBS = en.experiences.filter((e) => e.id !== 'exp-medis');

/** Everything a recruiter needs in plain text, below the cards. */
export default function About({ id, onOpen, cv }: { id?: string; onOpen: (index: number) => void; cv: ReturnType<typeof cvLink> }) {
  const [copied, setCopied] = useState(false);
  const a = en.availability;

  const copy = async () => {
    track('contact-copy', 'Contact: address copied');
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PERSONAL_INFO.email}`;
    }
  };

  return (
    <div className="below">
      <section id="about" className="about">
        <h2>About</h2>
        <div>
          {en.about.map((t) => <p key={t} className="big">{t}</p>)}
          <dl className="facts">
            <div><dt>Looking for</dt><dd>{a.headline.replace('Open to a ', '').replace(/^./, (c) => c.toUpperCase())}</dd></div>
            <div><dt>Start</dt><dd>{a.start}</dd></div>
            <div><dt>Field</dt><dd>{a.roles.replaceAll(' · ', ', ')}</dd></div>
            <div><dt>Where</dt><dd>{a.workMode}</dd></div>
            <div><dt>Languages</dt><dd>{en.languages.map((l) => `${l.name} (${l.level})`).join(', ')}</dd></div>
          </dl>
          <a className="pill-btn solid" {...cv}>Read my CV <ArrowUpRight aria-hidden /></a>
        </div>
      </section>

      <section id={id}>
        <h2>Projects</h2>
        <ul className="list">
          {ITEMS.map((it, i) => (
            <li key={it.art}>
              <button type="button" onClick={() => onOpen(i)}>
                <span className="list-name">{it.name}</span>
                <span className="list-kind">{it.kind}</span>
                <span className="list-figure">{it.project.metrics[0].value}<small>{it.project.metrics[0].label}</small></span>
                <ArrowUpRight aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Experience</h2>
        <ol className="jobs">
          {JOBS.map((e) => (
            <li key={e.id}>
              <p className="when">{e.period}</p>
              <div>
                <h3>{e.role}, {e.company}</h3>
                <p>{e.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Education</h2>
        <ol className="jobs">
          {en.education.map((e) => (
            <li key={e.degree}>
              <p className="when">{e.period}</p>
              <div>
                <h3>{e.degree}, {e.institution}</h3>
                {e.coursework && <p>{e.coursework.join(', ')}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Skills</h2>
        <dl className="skills">
          {en.skillCategories.map((s) => (
            <div key={s.title}><dt>{s.title}</dt><dd>{s.skills.join(', ')}</dd></div>
          ))}
        </dl>
      </section>

      <section id="contact" className="contact">
        <h2>Contact</h2>
        <div>
          <p className="big">{en.ui.contact.body}</p>
          <p className="mail">
            <a href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(en.ui.contact.mailSubject)}`} onClick={() => track('contact-email', 'Contact: email')}>{PERSONAL_INFO.email}</a>
            <button type="button" className="round" onClick={copy} aria-label={copied ? 'Address copied' : 'Copy the address'}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            </button>
          </p>
          <p className="elsewhere">
            <a href={PERSONAL_INFO.phoneHref} onClick={() => track('contact-phone', 'Contact: phone')}>{PERSONAL_INFO.phone}</a>
            <a href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noreferrer" onClick={() => track('contact-linkedin', 'Contact: LinkedIn')}>LinkedIn</a>
            <a href={PERSONAL_INFO.githubUrl} target="_blank" rel="noreferrer" onClick={() => track('contact-github', 'Contact: GitHub')}>GitHub</a>
            <a {...cv}>CV</a>
          </p>
        </div>
      </section>

      <footer>
        <p>© {new Date().getFullYear()} {PERSONAL_INFO.name}</p>
        <p>Visits are counted with <a href="https://www.goatcounter.com" target="_blank" rel="noreferrer">GoatCounter</a>: no cookies, no names.</p>
        <p>Project pictures are illustrations. <a href="/play/">Play the game version</a> · <a href="/classic/">Classic version (English, <span lang="fr">français</span>)</a></p>
      </footer>
    </div>
  );
}
