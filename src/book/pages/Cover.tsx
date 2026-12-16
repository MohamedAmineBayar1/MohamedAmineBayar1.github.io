import { PERSONAL_INFO } from '../../data/portfolioData';
import type { Content } from '../../types/portfolio';
import type { Variant } from '../BookApp';
import { Bubble, SpeedLines } from '../ink';
import { avatarFor } from './art';

/** A spiky starburst behind the hero (color edition). */
const BURST = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2;
  const r = i % 2 === 0 ? 49 - (i % 6) : 36;
  return `${(50 + r * Math.cos(angle)).toFixed(1)},${(50 + r * Math.sin(angle)).toFixed(1)}`;
}).join(' ');

export function Cover({
  c,
  variant,
  onGoTo,
  onOpenResume,
}: {
  c: Content;
  variant: Variant;
  onGoTo: (pageIndex: number) => void;
  onOpenResume: () => void;
}) {
  const words = PERSONAL_INFO.name.split(' ');
  const family = words.pop();

  return (
    <div className="mp-cover">
      <SpeedLines radial cx={48} cy={58} clear={38} count={140} />
      {variant === 'color' && (
        <svg className="mp-cover-burst" viewBox="0 0 100 100" aria-hidden="true">
          <polygon points={BURST} />
        </svg>
      )}
      <span className="mp-cover-vol">{c.manga.vol}</span>
      <h1 className="mp-cover-name">
        <span>{words.join(' ')}</span> <span className="mp-cover-family">{family}</span>
      </h1>
      <img className="mp-cover-avatar" src={avatarFor(variant)} alt={c.ui.hero.portraitAlt} />
      <Bubble tail="down-left" className="mp-cover-bubble">
        {c.manga.bubble}
      </Bubble>
      <div className="mp-cover-foot">
        <p className="mp-cover-role">{c.manga.role}</p>
        <div className="mp-actions">
          <button type="button" className="mp-btn" onClick={onOpenResume}>
            {c.ui.resume}
          </button>
          <button type="button" className="mp-btn mp-btn-solid" onClick={() => onGoTo(1)}>
            {c.manga.cta}
          </button>
        </div>
      </div>
    </div>
  );
}
