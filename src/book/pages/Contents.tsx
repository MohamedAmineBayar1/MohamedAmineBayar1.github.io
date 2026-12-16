import type { Content } from '../../types/portfolio';
import type { Variant } from '../BookApp';
import { InkPanel, SpeedLines } from '../ink';
import { CHAPTER_ORDER, chapterStart, type BookPage, type ChapterKey } from '../pages';
import { avatarFor, Drawing } from './art';

/** Each chapter gets its own panel shape and shading; the gutters between them are slanted. */
const PANELS: Record<ChapterKey, Omit<Parameters<typeof InkPanel>[0], 'seed' | 'children' | 'className'>> = {
  journey: { lean: [0, 0, 14, 0] },
  projects: { lean: [14, 0, 0, 0], tone: 'mid', fill: 'var(--accent-1)' },
  personal: { lean: [0, 14, 0, 0], tone: 'light', fill: 'var(--accent-2)' },
  skills: { lean: [0, 0, 0, 14] },
  contact: { fill: 'var(--accent-3)', tone: 'mid' },
};

export function Contents({
  c,
  variant,
  pages,
  onGoTo,
}: {
  c: Content;
  variant: Variant;
  pages: BookPage[];
  onGoTo: (pageIndex: number) => void;
}) {
  return (
    <div className="mp-sheet">
      <div className="mp-contents-head">
        <InkPanel seed="contents-title" className="mp-contents-title" lean={[0, 0, 22, 0]}>
          <SpeedLines radial clear={44} />
          <h2 className="mp-title mp-knockout">{c.book.contents}</h2>
          <p className="mp-knockout">
            {c.manga.vol} · {c.manga.role}
          </p>
        </InkPanel>
        <InkPanel
          seed="contents-face"
          className="mp-contents-face"
          lean={[22, 0, 0, 0]}
          fill="var(--accent-2)"
          image={{ src: avatarFor(variant), view: '300 180 440 500' }}
        />
      </div>

      <nav className="mp-toc" aria-label={c.book.contents}>
        {CHAPTER_ORDER.map((key, i) => {
          const start = chapterStart(pages, key);
          const last = key === 'contact';
          return (
            <InkPanel key={key} seed={`contents-${key}`} className={`mp-toc-panel mp-toc-${key}`} {...PANELS[key]}>
              <button type="button" onClick={() => onGoTo(start)}>
                <span className="mp-toc-number" aria-hidden="true">
                  {last ? '!' : i + 1}
                </span>
                <Drawing id={`chapter-${key}`} />
                <span className="mp-toc-label">
                  {!last && (
                    <small>
                      {c.manga.chapter} {i + 1}
                    </small>
                  )}
                  <strong>{c.manga.chapters[key]}</strong>
                </span>
                <span className="mp-toc-page">
                  {c.book.page} {start}
                </span>
              </button>
            </InkPanel>
          );
        })}
      </nav>
    </div>
  );
}
