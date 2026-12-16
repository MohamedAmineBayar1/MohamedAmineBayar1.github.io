import type { CSSProperties } from 'react';
import type { Content } from '../../types/portfolio';
import { Bubble, Caption, InkPanel, SpeedLines } from '../ink';
import { CHAPTER_ORDER, type BookPage } from '../pages';
import { ChapterTitle, Drawing } from './art';

/** Panel shapes and shading by position: one wide panel on top, two tall ones below. */
const SHAPES: Omit<Parameters<typeof InkPanel>[0], 'seed' | 'children' | 'className'>[] = [
  { cut: [0, 0, 16, 0] },
  { cut: [16, 8, 0, 0], lean: [0, 0, 12, 0] },
  { cut: [8, 0, 0, 0], lean: [12, 0, 0, 0] },
];
const FILLS = ['var(--accent-2)', 'var(--accent-1)', 'var(--accent-3)'];

export function Projects({ c, page }: { c: Content; page: Extract<BookPage, { kind: 'projects' }> }) {
  const chapter = page.chapter === 'personal' ? 'personal' : 'projects';
  const number = CHAPTER_ORDER.indexOf(chapter) + 1;

  return (
    <div className="mp-sheet">
      {page.opensChapter ? (
        <ChapterTitle seed={`${page.id}-title`} kicker={`${c.manga.chapter} ${number}`} title={c.manga.chapters[chapter]} />
      ) : (
        <Caption className="mp-running">
          {c.manga.chapter} {number} · {c.manga.chapters[chapter]}
        </Caption>
      )}

      <div className={`mp-missions mp-missions-${page.projects.length}`}>
        {page.projects.map((project, i) => (
          <InkPanel key={project.id} seed={project.id} className="mp-mission" {...SHAPES[i % SHAPES.length]}>
            <div className="mp-mission-art" style={{ '--fill': FILLS[i % FILLS.length] } as CSSProperties}>
              <SpeedLines radial clear={40} count={80} />
              <Drawing id={project.id} />
            </div>
            <div className="mp-mission-copy">
              <h3 className="mp-mission-title">{project.title}</h3>
              <Bubble tail="none">{c.manga.taglines[project.id] || project.summary}</Bubble>
              <ul className="mp-tags">
                {project.stack.slice(0, 4).map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              {project.links && (
                <div className="mp-links">
                  {project.links.map((link) => (
                    <a key={link.href} className="mp-btn mp-btn-solid" href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </InkPanel>
        ))}
      </div>
    </div>
  );
}
