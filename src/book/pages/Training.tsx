import type { Content } from '../../types/portfolio';
import type { Variant } from '../BookApp';
import { Caption, InkPanel, Sfx, SpeedLines } from '../ink';
import type { BookPage } from '../pages';
import { avatarFor, ChapterTitle, Drawing } from './art';

export function Training({ c, variant, page }: { c: Content; variant: Variant; page: Extract<BookPage, { kind: 'training' }> }) {
  return (
    <div className="mp-sheet">
      <ChapterTitle seed="training-title" title={c.manga.training} />

      <div className="mp-eyes">
        <InkPanel
          seed="training-eyes"
          className="mp-eyes-shot"
          cut={[9, 0, 12, 0]}
          fill="var(--accent-1)"
          image={{ src: avatarFor(variant), view: '300 310 420 150' }}
        />
        <Sfx className="mp-eyes-sfx">!!!</Sfx>
      </div>

      <div className="mp-stack">
        {page.education.map((school, i) => (
          <InkPanel
            key={school.institution}
            seed={`education-${i}`}
            className={`mp-school ${i === 0 ? 'mp-school-main' : ''}`}
            cut={i === 0 ? [12, 0, 16, 0] : [16, 0, 0, 0]}
          >
            {i === 0 && <SpeedLines radial clear={46} />}
            <Drawing id={i === 0 ? 'school-degree' : 'school-diploma'} />
            <Caption className="mp-period">
              {school.period} · {school.status}
            </Caption>
            <h3 className="mp-school-degree">{school.degree}</h3>
            <p className="mp-school-place">
              {school.institution} · {school.location}
            </p>
            {school.coursework && (
              <ul className="mp-tags mp-tags-center">
                {school.coursework.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
            )}
          </InkPanel>
        ))}
      </div>
    </div>
  );
}
