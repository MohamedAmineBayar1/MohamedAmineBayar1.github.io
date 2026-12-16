import { useState } from 'react';
import EmailModal from '../components/EmailModal';
import ResumeModal from '../components/ResumeModal';
import { LangProvider, useLang } from '../i18n';
import { BookPageView, PAGE_OPTS } from './BookPageView';
import { Bubble, Caption, InkDefs, InkPanel, Sfx, SpeedLines, VariantProvider } from './ink';
import { buildPages } from './pages';
import './book.css';

export type Variant = 'bw' | 'color';

/** Temporary review view (#kit): every ink piece. */
function InkKit({ variant }: { variant: Variant }) {
  return (
    <main className="ink-kit font-hand">
      <h1 style={{ fontFamily: 'Bangers', fontSize: '3rem' }}>Ink kit · {variant}</h1>
      <div className="ink-grid">
        {(['none', 'light', 'mid', 'dark'] as const).map((tone) => (
          <InkPanel key={tone} seed={`gallery-${tone}`} tone={tone}>
            <Caption>
              <strong>{tone === 'none' ? 'OPEN PANEL' : `${tone.toUpperCase()} SCREENTONE`}</strong>
              <p>Hand inked borders with paper grain.</p>
            </Caption>
          </InkPanel>
        ))}
        <InkPanel seed="accent-red" fill="var(--accent-1)">
          <Caption>Flat printed red</Caption>
        </InkPanel>
        <InkPanel seed="accent-yellow" fill="var(--accent-2)">
          <Caption>Flat printed yellow</Caption>
        </InkPanel>
        <InkPanel seed="accent-blue" fill="var(--accent-3)">
          <Caption>Flat printed blue</Caption>
        </InkPanel>
        <InkPanel seed="bubble">
          <Bubble>Let's go on an adventure!</Bubble>
        </InkPanel>
        <InkPanel seed="shout">
          <Bubble shout>WHAM!</Bubble>
        </InkPanel>
        <InkPanel seed="lines">
          <SpeedLines radial />
          <Sfx>POW!</Sfx>
        </InkPanel>
        <InkPanel seed="caption">
          <Caption>Meanwhile, at the next page…</Caption>
        </InkPanel>
      </div>
    </main>
  );
}

/** Temporary review view (#pages): every page of the book, stacked at design size. */
function PagesPreview({ variant }: { variant: Variant }) {
  const { c } = useLang();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const pages = buildPages(c, PAGE_OPTS);

  return (
    <main className="mp-preview">
      {pages.map((page, index) => (
        <BookPageView
          key={page.id}
          page={page}
          index={index}
          variant={variant}
          pages={pages}
          onGoTo={(target) => document.querySelectorAll('.manga-page')[target]?.scrollIntoView()}
          onOpenResume={() => setResumeOpen(true)}
          onOpenEmail={() => setEmailOpen(true)}
        />
      ))}
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      <EmailModal isOpen={emailOpen} onClose={() => setEmailOpen(false)} />
    </main>
  );
}

export default function BookApp({ variant }: { variant: Variant }) {
  return (
    <LangProvider>
      <VariantProvider variant={variant}>
        <div className="book" data-variant={variant}>
          <InkDefs />
          {location.hash === '#kit' && <InkKit variant={variant} />}
          {location.hash === '#pages' && <PagesPreview variant={variant} />}
        </div>
      </VariantProvider>
    </LangProvider>
  );
}
