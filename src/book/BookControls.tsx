import { useLang, type Lang } from '../i18n';
import { InkPanel } from './ink';

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 32 20" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M2 11.5C9 9.5 16 9 27 10M19 3c3 3.5 6 5.5 11 7-5 2-8 4-11 7.5" />
    </svg>
  );
}

export function BookControls({
  label,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onOpenResume,
}: {
  label: string;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onOpenResume: () => void;
}) {
  const { lang, setLang, c } = useLang();
  return (
    <nav className="mb-controls">
      <InkPanel seed="controls" className="mb-bar">
        <button type="button" className="mp-btn mb-arrow" onClick={onPrev} aria-label={c.book.prev} aria-disabled={!canPrev}>
          <Arrow back />
        </button>
        <span className="mb-count" aria-live="polite">
          {label}
        </span>
        <button type="button" className="mp-btn mb-arrow" onClick={onNext} aria-label={c.book.next} aria-disabled={!canNext}>
          <Arrow />
        </button>
        <div className="mb-lang" role="group" aria-label={c.ui.language}>
          {(['en', 'fr'] as Lang[]).map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <button type="button" className="mp-btn mp-btn-solid mb-resume" onClick={onOpenResume}>
          {c.ui.resume}
        </button>
      </InkPanel>
    </nav>
  );
}
