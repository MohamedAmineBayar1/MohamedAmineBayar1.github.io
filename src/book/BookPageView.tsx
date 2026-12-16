import type { ReactNode } from 'react';
import { useLang } from '../i18n';
import type { Variant } from './BookApp';
import { useSize } from './ink';
import type { BookPage } from './pages';
import { Back } from './pages/Back';
import { Contact } from './pages/Contact';
import { Contents } from './pages/Contents';
import { Cover } from './pages/Cover';
import { Journey } from './pages/Journey';
import { Projects } from './pages/Projects';
import { Skills } from './pages/Skills';
import { Training } from './pages/Training';

/** How much content fits on one page, in both languages. Pass to `buildPages`. */
export const PAGE_OPTS = { experiencesPerPage: 2, projectsPerPage: 3 };

/** Every page is drawn on a canvas this wide (and 792 high), then scaled to the box it gets. */
const DESIGN_WIDTH = 560;

export function BookPageView({
  page,
  index,
  variant,
  pages,
  onGoTo,
  onOpenResume,
  onOpenEmail,
}: {
  page: BookPage;
  index: number;
  variant: Variant;
  pages: BookPage[];
  onGoTo: (pageIndex: number) => void;
  onOpenResume: () => void;
  onOpenEmail: () => void;
}) {
  const { c } = useLang();
  const [ref, [width]] = useSize<HTMLElement>();

  let body: ReactNode = null;
  switch (page.kind) {
    case 'cover':
      body = <Cover c={c} variant={variant} onGoTo={onGoTo} onOpenResume={onOpenResume} />;
      break;
    case 'contents':
      body = <Contents c={c} variant={variant} pages={pages} onGoTo={onGoTo} />;
      break;
    case 'journey':
      body = <Journey c={c} variant={variant} page={page} />;
      break;
    case 'training':
      body = <Training c={c} variant={variant} page={page} />;
      break;
    case 'projects':
      body = <Projects c={c} page={page} />;
      break;
    case 'skills':
      body = <Skills c={c} page={page} />;
      break;
    case 'contact':
      body = <Contact c={c} variant={variant} onOpenEmail={onOpenEmail} />;
      break;
    case 'back':
      body = <Back c={c} />;
      break;
  }

  // In a spread the odd pages are on the left, so their number goes to the left corner.
  const side = index % 2 === 0 ? 'mp-number-right' : 'mp-number-left';

  return (
    <article ref={ref} className="book-paper manga-page" data-page={page.id}>
      <div className="mp-canvas" style={{ transform: `scale(${(width || DESIGN_WIDTH) / DESIGN_WIDTH})` }}>
        {body}
        {page.kind !== 'cover' && page.kind !== 'back' && <span className={`mp-number ${side}`}>{index}</span>}
      </div>
    </article>
  );
}
