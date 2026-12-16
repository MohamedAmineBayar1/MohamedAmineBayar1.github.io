# Manga book portfolio: design

Date: 2026-12-16 · Branch: `manga-book` · Status: approved by Amine

## Intent

Try two new looks for the portfolio that read like a real, hand-drawn manga volume you
leaf through, not a website with manga decoration:

- **Black & white** (`/bw/`): ink on paper, screentone shading only. Even the avatar is inked
  black and white.
- **Color** (`/color/`): the same book as a "colored special edition".

The pages turn: scrolling turns them, and arrows, swipe or clicking a page corner turn them
too. Visitors still find everything: internships, experience, projects, skills, contact.

The current site at `/` stays exactly as it is. These are trials; Amine picks one later.

## Goals

- Feels hand-made: wobbly ink panel borders, hand lettering, brush strokes, speed lines,
  screentone, paper grain. No perfectly straight UI boxes on the book pages.
- Real page turns: a 3D page curl as you go from one page to the next.
- All existing content shown, in English and French, read from `src/i18n/en.ts` / `fr.ts`
  and `src/data/portfolioData.ts`. No content is rewritten or duplicated.
- Works on phones (single page at a time, swipe) and desktop (two-page spread).
- Resume button, "Write to me" email popup, LinkedIn and GitHub links keep working.

## Non-goals

- Replacing the live homepage. Deploying the trial pages is Amine's call after review.
- New content, a CMS, a backend.
- A dark-mode variant of the book (paper is the point).

## Anti-goals (failure even if it "works")

- Looks like a clean web template with a manga font pasted on.
- Content trapped behind the animation: someone who cannot scroll-flip still has to reach
  every chapter (contents page links, arrow keys, buttons).
- Motion sickness: with `prefers-reduced-motion`, pages cross-fade instead of curling.
- The live site at `/` changes or breaks.

## Approach (chosen)

Considered:

1. **Multi-page Vite build, one shared book component, two themes (chosen).** `bw/index.html`
   and `color/index.html` are extra Vite entries, so GitHub Pages serves `/bw/` and `/color/`
   as real folders (no SPA 404 hack). One `MangaBook` component takes `variant: 'bw' | 'color'`.
   Page turns are our own CSS 3D transforms driven by a page index; scroll maps to that index.
2. A page-flip library (e.g. react-pageflip / StPageFlip): realistic curl for free, but it
   fights scroll-driven turning, is canvas or DOM-heavy, and is unmaintained-ish. Rejected.
3. Two independent copies of the site: doubles every future content edit. Rejected.

## The book

Page order (desktop shows them as spreads, phone one by one):

1. **Cover:** large inked avatar, name in hand lettering, "Vol. 01", role, the "Looking for a
   6-month PFE internship" speech bubble, buttons: Resume, Read.
2. **Contents:** chapter list; each entry jumps to its page.
3. **Ch. 1 Journey (internships & experience):** one panel per entry of `c.experiences`:
   period tag, role, company, the summary in a speech bubble, 3 tech tags. Education
   ("Training arc") after it. Split over as many pages as needed.
4. **Ch. 2 Missions (projects):** action panels with speed lines, one per `c.projects`, using
   the `manga.taglines` line; links to each project if it has one.
5. **Ch. 3 Side quests:** `c.personalProjects`, same style.
6. **Ch. 4 Abilities:** skills as a stats/abilities page; `CORE_SKILLS` stand out (solid ink).
7. **Final chapter: contact:** big bubble, availability, Write to me (EmailModal), LinkedIn,
   GitHub. Back cover: "To be continued…".

A small fixed control bar outside the book: previous / next, page "x / n", language EN/FR,
Resume. Chapter jump from the contents page and via URL hash (`#journey` etc.).

## Page turning

- Scroll: the page is a tall scroll track; scroll progress maps to a page index, with
  snapping so you settle on a whole page. The turning page's rotation follows scroll
  between two snaps (scrubbed), so it feels like you are pulling the page.
- Arrows / PageUp / PageDown / space, swipe on touch, clicking the outer page corner, and the
  control bar all move one page (by scrolling to that page's snap point, so scroll stays the
  single source of truth).
- Desktop ≥ 1024px: two-page spread, the right page turns over the spine. Below: one page,
  turning from the right edge.
- Reduced motion: no rotation, quick cross-fade.

## Hand-made look

- Panel borders: SVG paths with slight random wobble (seeded, stable per panel) plus an SVG
  roughen filter (`feTurbulence` + `feDisplacementMap`), variable stroke width like a brush.
- Lettering: a hand-lettering font for bubbles and captions (e.g. "Patrick Hand" or
  "Comic Neue" body, "Bangers" kept for big SFX titles), loaded from Google Fonts on the
  book pages only.
- Screentone dots, hatch lines, speed lines and SFX words as reusable SVG/CSS pieces.
- Paper: off-white with a subtle grain texture; page edges and a spine shadow.

## Black & white vs color

- **BW:** only ink (#111) and paper (#f4f1ea), greys done with screentone, never flat grey.
  Avatar: a pre-processed inked version (`public/assets/avatar_ink.png`) made by a script
  with `sharp` (already a dependency) from `anime_user_avatar_transparent.png` (RGBA, transparent
  background): greyscale, high-contrast threshold for the line art, mid-tones turned into a
  dot screentone, transparency kept. The script is committed (`scripts/ink-avatar.mjs`) and
  its output is committed so the build does not depend on it.
- **Color:** same pages, flat cel colors with ink outlines: the existing manga red
  `#ef3b2d`, a yellow `#ffd400`, a blue `#0553f5`, on paper. Original avatar in color.

## Constraints

- Stack stays React 19, Vite, Tailwind 4, `motion` (already installed). No new runtime
  dependency unless it is small and justified in the plan.
- `npm run lint` (tsc) and `npm run build` must pass; `dist/bw/index.html` and
  `dist/color/index.html` must exist after build.
- `/` renders exactly as before (no edits to `MangaPage.tsx` beyond what sharing requires).
- Work stays on branch `manga-book`; nothing is pushed to `main` without Amine's go.

## Left to the builder

Exact panel layouts per page, font pick between the two hand fonts, the exact wobble and
screentone parameters, how many experiences fit per page.
