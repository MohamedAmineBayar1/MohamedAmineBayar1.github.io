import { PERSONAL_INFO } from '../../data/portfolioData';
import type { Content } from '../../types/portfolio';
import { Bubble, Caption, InkPanel, SpeedLines } from '../ink';

export function Back({ c }: { c: Content }) {
  return (
    <div className="mp-sheet mp-back">
      <InkPanel seed="back" className="mp-back-panel" fill="var(--accent-3)">
        <SpeedLines radial clear={36} count={150} />
        <Bubble shout className="mp-back-shout">
          {c.manga.end}
        </Bubble>
        <Caption className="mp-back-credit">
          © {new Date().getFullYear()} {PERSONAL_INFO.name}
        </Caption>
      </InkPanel>
    </div>
  );
}
