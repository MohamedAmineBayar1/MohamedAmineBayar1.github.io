import type { Content } from '../../types/portfolio';
import type { Variant } from '../BookApp';
import { Bubble, Caption, InkPanel, Sfx, SpeedLines } from '../ink';
import { CHAPTER_ORDER, type BookPage } from '../pages';
import { avatarFor, ChapterTitle } from './art';

/** Close-ups of the narrator, so consecutive panels do not repeat the same framing. */
const SHOTS = ['270 210 470 540', '380 340 240 250', '90 70 720 900', '335 315 190 190'];

export function Journey({ c, variant, page }: { c: Content; variant: Variant; page: Extract<BookPage, { kind: 'journey' }> }) {
  const number = CHAPTER_ORDER.indexOf('journey') + 1;
  return (
    <div className="mp-sheet">
      {page.opensChapter ? (
        <ChapterTitle seed="journey-title" kicker={`${c.manga.chapter} ${number}`} title={c.manga.chapters.journey} />
      ) : (
        <Caption className="mp-running">
          {c.manga.chapter} {number} · {c.manga.chapters.journey}
        </Caption>
      )}

      <div className="mp-stack">
        {page.experiences.map((job, i) => {
          const flip = i % 2 === 1;
          const shot = c.experiences.findIndex((e) => e.id === job.id);
          return (
            <InkPanel
              key={job.id}
              seed={job.id}
              className={`mp-job ${flip ? 'mp-job-flip' : ''}`}
              cut={flip ? [18, 0, 0, 0] : [0, 0, 18, 0]}
            >
              <Caption className="mp-period">
                {job.period} · {job.type}
              </Caption>
              <Sfx className="mp-job-sfx">{flip ? '!!' : '!?'}</Sfx>
              <h3 className="mp-job-role">{job.role}</h3>
              <p className="mp-job-company">
                {job.company} · {job.location}
              </p>
              <div className="mp-job-talk">
                <InkPanel
                  seed={`${job.id}-face`}
                  className="mp-job-face"
                  tone="light"
                  fill="var(--accent-2)"
                  lean={flip ? [14, 0, 0, 0] : [0, 14, 0, 0]}
                  image={{ src: avatarFor(variant), view: SHOTS[shot % SHOTS.length] }}
                />
                <div className="mp-job-speech">
                  <SpeedLines radial clear={52} />
                  <Bubble tail={flip ? 'right' : 'left'}>{job.summary}</Bubble>
                </div>
              </div>
              <ul className="mp-tags">
                {job.technologies.slice(0, 3).map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </InkPanel>
          );
        })}
      </div>
    </div>
  );
}
