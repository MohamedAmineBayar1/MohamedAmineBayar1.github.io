import { PERSONAL_INFO } from '../../data/portfolioData';
import type { Content } from '../../types/portfolio';
import type { Variant } from '../BookApp';
import { Bubble, Caption, InkPanel, SpeedLines } from '../ink';
import { avatarFor, ChapterTitle } from './art';

export function Contact({ c, variant, onOpenEmail }: { c: Content; variant: Variant; onOpenEmail: () => void }) {
  return (
    <div className="mp-sheet">
      <ChapterTitle seed="contact-title" title={c.manga.chapters.contact} />

      <InkPanel seed="contact-hero" className="mp-contact-hero" cut={[9, 0, 14, 0]} fill="var(--accent-1)">
        <SpeedLines radial cx={34} cy={60} clear={36} />
        <img src={avatarFor(variant)} alt="" />
        <Bubble shout className="mp-contact-shout">
          {c.manga.contactTitle}
        </Bubble>
      </InkPanel>

      <Caption className="mp-availability">
        <strong>{c.availability.headline}</strong>
        <span>
          {c.availability.duration} · {c.availability.start}
        </span>
        <span>{c.availability.workMode}</span>
      </Caption>

      <InkPanel seed="contact-actions" className="mp-contact-actions" cut={[0, 8, 0, 0]} tone="mid" fill="var(--accent-2)">
        <button type="button" className="mp-btn mp-btn-solid mp-btn-big" onClick={onOpenEmail}>
          {c.ui.contact.write}
        </button>
        <a className="mp-btn mp-btn-big" href={PERSONAL_INFO.linkedinUrl} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="mp-btn mp-btn-big" href={PERSONAL_INFO.githubUrl} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </InkPanel>
    </div>
  );
}
