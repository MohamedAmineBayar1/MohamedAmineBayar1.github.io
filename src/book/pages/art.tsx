import type { ReactNode } from 'react';
import { PERSONAL_INFO } from '../../data/portfolioData';
import type { Variant } from '../BookApp';
import { InkPanel } from '../ink';

/** The hero: inked in the black-and-white edition, in color in the other. */
export function avatarFor(variant: Variant) {
  return variant === 'bw' ? '/assets/avatar_ink.png' : PERSONAL_INFO.avatarSrc;
}

/** Banner that opens a page: chapter number in a black tab, big title, motion streaks. */
export function ChapterTitle({ kicker, title, seed }: { kicker?: string; title: string; seed: string }) {
  return (
    <InkPanel seed={seed} className="mp-banner" fill="var(--accent-2)" cut={[0, 0, 9, 0]}>
      {kicker && <span className="mp-kicker">{kicker}</span>}
      <h2 className="mp-banner-title">{title}</h2>
    </InkPanel>
  );
}

/*
 * Small inked drawings: one per project, chapter and school. Classes f1/f2/f3 are screentone or solid ink in
 * black and white, and flat colors in the color edition (see book.css).
 */
const DRAWINGS: Record<string, ReactNode> = {
  'chapter-journey': (
    <>
      <path className="f1" d="M6 94c22-14 20-26 8-36-9-8 0-20 24-20l12 2c-20 4-24 11-13 19 16 12 17 24 5 35z" />
      <path d="M62 62V8" />
      <path className="f2" d="M62 10l30 8-8 10 8 10-30-4z" />
      <path d="M50 64h24" />
    </>
  ),
  'chapter-projects': (
    <>
      <circle className="f1" cx="46" cy="54" r="40" />
      <circle className="paper" cx="46" cy="54" r="27" />
      <circle className="f2" cx="46" cy="54" r="12" />
      <path className="line" d="M46 54l40-40M74 10l4 16 16 4" />
    </>
  ),
  'chapter-personal': (
    <>
      <circle className="f1" cx="50" cy="52" r="42" />
      <circle className="paper" cx="50" cy="52" r="32" />
      <path className="f2" d="M70 30L56 58 44 46z" />
      <path className="f3" d="M30 74l14-28 12 12z" />
      <path d="M50 10V3M50 101v-7M8 52H1M99 52h-7" />
    </>
  ),
  'chapter-skills': <path className="f3" d="M60 3L16 56h27l-9 41 50-60H55z" />,
  'chapter-contact': (
    <>
      <path className="f1" d="M8 24h84v56H8z" />
      <path className="paper" d="M8 24l42 34 42-34z" />
      <path d="M8 80l32-30M92 80L60 50" />
    </>
  ),
  'school-degree': (
    <>
      <path className="f1" d="M26 46v24c12 12 36 12 48 0V46" />
      <path className="f2" d="M50 16l46 20-46 20L4 36z" />
      <path className="line" d="M84 42v26" />
      <path className="f3" d="M79 68h10l3 16H76z" />
    </>
  ),
  'school-diploma': (
    <>
      <path className="f1" d="M10 24h72v46H10z" />
      <path d="M22 38h48M22 49h36" />
      <circle className="f2" cx="70" cy="66" r="15" />
      <path className="f3" d="M62 79l-4 17 11-7 9 8 1-18" />
    </>
  ),
  'triage-agents': (
    <>
      <rect className="f1" x="8" y="18" width="84" height="56" rx="7" />
      <path className="paper" d="M16 26h68v40H16z" />
      <path className="line" d="M18 48h14l6-15 9 30 8-22 5 7h22" />
      <path d="M38 74l-5 14h34l-5-14" />
      <path className="f2" d="M70 8h10v7h7v10h-7v7H70v-7h-7V15h7z" />
    </>
  ),
  'xai-defects': (
    <>
      <path className="f1" d="M8 16l70-6 4 66-72 8z" />
      <path className="line" d="M40 13l-4 16 11 9-13 14 8 8-9 22" />
      <circle className="paper" cx="61" cy="52" r="22" />
      <path className="line" d="M55 33l-2 10 10 8-11 12 6 9" />
      <circle className="line" cx="61" cy="52" r="22" />
      <path className="f2" d="M75 70l7-6 14 20-8 8z" />
    </>
  ),
  'eurocode-rag': (
    <>
      <path className="f3" d="M6 40l44 12 44-12v46L50 96 6 86z" />
      <path className="paper" d="M12 36l38 12v40L12 78zM88 36L50 48v40l38-10z" />
      <path d="M19 49l23 7M19 58l23 7M19 67l17 5M81 49l-23 7M81 58l-23 7" />
      <path className="f1" d="M30 6h42v22H56l-10 12 1-12H30z" />
      <path className="line" d="M41 17h2M50 17h2M59 17h2" />
    </>
  ),
  'report-automation': (
    <>
      <path className="f1" d="M30 8h48v66H30z" />
      <path className="paper" d="M18 20h36l14 13v57H18z" />
      <path d="M54 20v13h14M27 42h28M27 52h32M27 62h20" />
      <circle className="f2" cx="72" cy="72" r="19" />
      <path className="check" d="M62 72l7 8 13-16" />
    </>
  ),
  'odoo-maintenance': (
    <>
      <path className="f1" d="M36 6h14l2 11 9 4 10-6 9 10-7 9 4 9 11 3v13l-11 3-4 9 6 9-10 10-9-7-9 4-2 11H36l-2-11-9-4-10 7-9-10 7-9-4-9-11-3V46l11-3 4-9-6-9 10-10 9 7 9-4z" transform="translate(6 4) scale(.82)" />
      <circle className="paper" cx="41" cy="47" r="13" />
      <path className="f2" d="M93 40c2 10-7 19-17 16L47 91c-7 8-18-2-11-10l31-33c-3-11 7-20 18-16L73 44l9 9z" />
    </>
  ),
  'medis-portal': (
    <>
      <path className="f1" d="M18 14h64v80H18z" />
      <path className="paper" d="M25 22h50v65H25z" />
      <path className="f2" d="M38 7h24v14H38z" />
      <path d="M31 36l5 5 8-10M31 54l5 5 8-10M31 72l5 5 8-10M50 39h19M50 57h19M50 75h13" />
    </>
  ),
  'turbofan-maintenance-agent': (
    <>
      <circle className="f1" cx="50" cy="50" r="44" />
      <circle className="paper" cx="50" cy="50" r="37" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(0 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(45 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(90 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(135 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(180 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(225 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(270 50 50)" />
      <path className="f2" d="M50 50L44 14h12z" transform="rotate(315 50 50)" />
      <circle className="paper" cx="50" cy="50" r="10" />
      <path className="line" d="M50 45c5 0 5 7 0 7" />
    </>
  ),
  'clinical-trial-matcher': (
    <>
      <path d="M22 8h28M27 8v27L9 79c-3 8 2 13 9 13h36c7 0 12-5 9-13L45 35V8" />
      <path className="f1" d="M20 56h32l11 27c2 5-1 9-6 9H15c-5 0-8-4-6-9z" />
      <path d="M26 70h3M40 78h3M33 62h2" />
      <circle className="paper" cx="70" cy="34" r="22" />
      <path className="line" d="M59 34l8 9 14-17" />
      <path className="f2" d="M82 54l8-6 8 14-8 7z" />
    </>
  ),
  'footage-finder': (
    <>
      <path className="f1" d="M8 36h84v54H8z" />
      <path className="paper" d="M8 36L4 18l82-12 4 18z" />
      <path className="f2" d="M16 16l14-2 8 16-14 2zM46 12l14-2 8 16-14 2zM74 8l12-2 4 16-8 2z" />
      <path className="paper" d="M40 49l27 14-27 15z" />
    </>
  ),
  episodle: (
    <>
      <path d="M32 6l18 18L70 4" />
      <rect className="f3" x="6" y="24" width="88" height="66" rx="12" />
      <rect className="paper" x="15" y="33" width="55" height="48" rx="8" />
      <path className="line" d="M32 50c1-12 22-12 21 0 0 8-11 7-11 16M42 74v1" />
      <circle className="f2" cx="82" cy="43" r="5" />
      <circle className="f2" cx="82" cy="60" r="5" />
      <path d="M22 90l-5 8M78 90l5 8" />
    </>
  ),
};

/** A project that has no drawing yet gets an impact star. */
const FALLBACK = <path className="f1" d="M50 4l11 27 29-10-17 25 23 17-30 4 3 29-19-22-19 22 3-29-30-4 23-17-17-25 29 10z" />;

export function Drawing({ id }: { id: string }) {
  return (
    <svg className="mp-art" viewBox="0 0 100 100" aria-hidden="true">
      {DRAWINGS[id] ?? FALLBACK}
    </svg>
  );
}
