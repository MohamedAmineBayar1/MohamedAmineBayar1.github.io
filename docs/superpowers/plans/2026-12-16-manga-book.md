# Manga Book Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two trial pages, `/bw/` and `/color/`, that show the portfolio as a hand-drawn manga book whose pages turn on scroll, arrows, swipe or corner click.

**Architecture:** Two extra Vite HTML entries mount one `MangaBook` component with `variant: 'bw' | 'color'`. Pure modules decide the page list (`pages.ts`), the scroll-to-page math (`flip.ts`) and hand-drawn border paths (`wobble.ts`); React components render ink pieces and pages; CSS 3D transforms turn the leaves. Scroll position is the single source of truth for which page is shown.

**Tech Stack:** React 19, Vite 8, Tailwind 4, `motion` (installed), `sharp` (installed) for the avatar script, Vitest (new dev dependency) for the pure modules.

**Spec:** `docs/superpowers/specs/2026-12-16-manga-book-design.md`

## Global Constraints

- Work on branch `manga-book`. Never push. Never touch `main`.
- `/` must render exactly as before: do not change `src/manga/MangaPage.tsx`, `src/App.tsx`, `src/main.tsx`, `index.html`.
- Content comes only from `src/i18n/en.ts`, `src/i18n/fr.ts` (type `Content` in `src/types/portfolio.ts`) and `src/data/portfolioData.ts`. Do not add or rewrite portfolio text. New UI words needed only by the book (e.g. "Contents", "Next page") go in a new `book` section of `Content`, filled in both `en.ts` and `fr.ts`.
- No new runtime dependency. Only dev dependency allowed: `vitest`.
- BW palette: ink `#111111`, paper `#f4f1ea`; greys only as screentone, never flat grey fills.
- Color palette: red `#ef3b2d`, yellow `#ffd400`, blue `#0553f5`, ink `#111111`, paper `#f4f1ea`.
- Fonts on book pages: "Bangers" (titles, SFX) and "Patrick Hand" (bubbles, captions, body), from Google Fonts in `bw/index.html` and `color/index.html` only.
- Desktop spread at viewport width ≥ 1024px; single page below.
- `prefers-reduced-motion: reduce`: no rotation; pages cross-fade.
- Done means: `npm run lint`, `npx vitest run`, `npm run build` all pass, and `dist/bw/index.html`, `dist/color/index.html` exist.

## Review Focus

1. Resizing across 1024px mid-book: the reader stays on the same page (spread ↔ single conversion goes through the page index). Test in Task 2 (`viewForPage`/`pagesForView` round trip).
2. Opening `/bw/#skills` (or any chapter hash): the book opens at that chapter. Test in Task 2 (`chapterFromHash`).
3. Switching EN ↔ FR mid-book: the reader stays in the same chapter even if page counts differ. Test in Task 2 (`buildPages` same chapter keys for `en` and `fr`) + behavior in Task 6.
4. Keyboard and screen-reader users: links and buttons on pages that are turned away are not focusable (`inert` on every page not currently visible). Checked in Task 6, Step 3.
5. French text is longer: no page clips text at 1280×800 or 390×844. Pick per-page counts so it fits; verified by screenshots in Task 7.

---

### Task 1: Entries and test tooling

**Files:**
- Create: `bw/index.html`, `color/index.html`, `src/book/main-bw.tsx`, `src/book/main-color.tsx`, `src/book/BookApp.tsx`, `src/book/book.css`, `scripts/check-dist.mjs`
- Modify: `vite.config.ts`, `package.json`

**Interfaces:**
- Produces: `BookApp({ variant }: { variant: 'bw' | 'color' })` default export in `src/book/BookApp.tsx`: wraps `LangProvider` + `MotionConfig reducedMotion="user"` + `ResumeModal`, renders `<MangaBook variant onOpenResume />` (Task 6; until then a placeholder `<main data-variant={variant}>`). `type Variant = 'bw' | 'color'` exported from `src/book/BookApp.tsx`.

- [ ] **Step 1:** Install `vitest` as a dev dependency; add script `"test": "vitest run"`.
- [ ] **Step 2:** Write `scripts/check-dist.mjs`: exits 1 unless `dist/index.html`, `dist/bw/index.html`, `dist/color/index.html` all exist; prints `dist ok` otherwise.
- [ ] **Step 3:** Run `npm run build && node scripts/check-dist.mjs`. Expected: FAIL (missing `dist/bw/index.html`).
- [ ] **Step 4:** Add `build.rollupOptions.input` with `main: index.html`, `bw: bw/index.html`, `color: color/index.html` (absolute via `path.resolve(__dirname, …)`). Create both HTML files: same meta as `index.html` minus the dark-theme script, plus Bangers + Patrick Hand font link, `<div id="root">`, module script `/src/book/main-bw.tsx` / `/src/book/main-color.tsx`. Each main imports `../index.css`, `./book.css` and renders `<BookApp variant="bw" | "color" />`.
- [ ] **Step 5:** Run `npm run lint && npm run build && node scripts/check-dist.mjs`. Expected: `dist ok`. Also `git diff --stat main -- index.html src/App.tsx src/main.tsx src/manga` is empty.
- [ ] **Step 6:** Commit `Book: bw and color entries`.

### Task 2: Pure book logic (pages, flip math, wobble)

**Files:**
- Create: `src/book/pages.ts`, `src/book/flip.ts`, `src/book/wobble.ts`, `src/book/pages.test.ts`, `src/book/flip.test.ts`, `src/book/wobble.test.ts`

**Interfaces (Produces):**
```ts
// pages.ts
export type ChapterKey = 'journey' | 'projects' | 'personal' | 'skills' | 'contact';
export const CHAPTER_ORDER: ChapterKey[] = ['journey', 'projects', 'personal', 'skills', 'contact'];
export type BookPage = { id: string; chapter?: ChapterKey } & (
  | { kind: 'cover' } | { kind: 'contents' }
  | { kind: 'journey'; experiences: ExperienceItem[]; opensChapter: boolean }
  | { kind: 'training'; education: EducationItem[] }
  | { kind: 'projects'; projects: Project[]; opensChapter: boolean }   // chapter 'projects' or 'personal'
  | { kind: 'skills'; categories: SkillCategory[] }
  | { kind: 'contact' } | { kind: 'blank' } | { kind: 'back' } );
export function buildPages(c: Content, opts?: { experiencesPerPage?: number; projectsPerPage?: number }): BookPage[]; // defaults 2 and 2
export function chapterStart(pages: BookPage[], key: ChapterKey): number; // index of first page with that chapter
export function chapterFromHash(hash: string): ChapterKey | null;         // '#skills' -> 'skills', unknown -> null

// flip.ts  (a "view" = what is on screen: one page, or a spread)
export function viewCount(pageCount: number, spread: boolean): number;
export function pagesForView(view: number, pageCount: number, spread: boolean): [number | null, number | null]; // [left, right]
export function viewForPage(page: number, spread: boolean): number;
export function progressToView(progress: number, views: number): { view: number; turn: number }; // turn in [0,1)
export function scrollTopForView(view: number, views: number, maxScroll: number): number;

// wobble.ts
export function hashSeed(s: string): number;
export function wobblyRectPath(w: number, h: number, seed: number, amplitude?: number, step?: number): string; // defaults 1.5, 24
```
Rules: page order is cover, contents, journey pages (experiences in content order), one training page, projects, personal, skills, contact, then `blank` if needed so the total is even, then `back`. Spread rule: view 0 = `[null, 0]` (cover alone on the right); view v>0 = `[2v-1, 2v]`, an index ≥ pageCount becomes `null`. Single: view v = `[null, v]`. `progressToView` maps `progress∈[0,1]` onto `position = progress × (views−1)`, `view = floor`, `turn = frac`, clamped so progress 1 gives `{view: views−1, turn: 0}`. `scrollTopForView = round(view/(views−1) × maxScroll)` (0 when views = 1). `wobblyRectPath` walks the rectangle edges in `step`-px segments, offsetting each point by a seeded pseudo-random value in `[−amplitude, amplitude]` (mulberry32).

- [ ] **Step 1: Write failing tests.**
  - `pages.test.ts`: for both `en` and `fr`: `pages[0].kind === 'cover'`, `pages[1].kind === 'contents'`, last is `back`, length is even; every `c.experiences` id appears exactly once across journey pages; every `c.projects` and `c.personalProjects` id appears exactly once; `CHAPTER_ORDER.map(k => chapterStart(pages,k))` is strictly increasing; the set of chapter keys is identical for `en` and `fr`; `chapterFromHash('#skills') === 'skills'`, `chapterFromHash('#nope') === null`, `chapterFromHash('') === null`.
  - `flip.test.ts`: `pagesForView(0,10,true)` → `[null,0]`; `pagesForView(1,10,true)` → `[1,2]`; `pagesForView(5,10,true)` → `[9,null]`; `viewCount(10,true) === 6`; `viewCount(10,false) === 10`; for every page p in 0..9 and both modes, `pagesForView(viewForPage(p,m),10,m)` contains p; `progressToView(0,6)` → `{view:0,turn:0}`; `progressToView(0.5,5)` → `{view:2,turn:0}`; `progressToView(1,6)` → `{view:5,turn:0}`; `progressToView(0.1,6).turn` ≈ 0.5; `scrollTopForView(3,6,1000) === 600`; `scrollTopForView(0,1,1000) === 0`.
  - `wobble.test.ts`: same args give the same string; different seeds give different strings; path starts with `M` and ends with `Z`; every number pair parsed from the path lies within `amplitude` of the rectangle border; `hashSeed('a') !== hashSeed('b')`.
- [ ] **Step 2:** Run `npx vitest run src/book`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement the three modules to the signatures and rules above.
- [ ] **Step 4:** Run `npx vitest run src/book && npm run lint`. Expected: all pass.
- [ ] **Step 5:** Commit `Book: page list, flip math, wobbly borders`.

### Task 3: Inked black-and-white avatar

**Files:**
- Create: `scripts/ink-avatar.mjs`, `public/assets/avatar_ink.png` (generated, committed)
- Modify: `src/data/portfolioData.ts` (add `avatarInkSrc: '/assets/avatar_ink.png'` to `PERSONAL_INFO`)

**Interfaces:** Produces `PERSONAL_INFO.avatarInkSrc`.

- [ ] **Step 1:** Write `scripts/ink-avatar.mjs` (run with `node scripts/ink-avatar.mjs`) that reads `public/assets/anime_user_avatar_transparent.png` (RGBA 896×1200, transparent background) with `sharp` and writes `public/assets/avatar_ink.png`, same size, alpha kept. Look: pure ink lines and solid blacks (hair, jacket) from a high-contrast threshold of the greyscale; skin and other mid-tones become a 45° dot screentone (dot size from tone); highlights paper-white. Only two colors in opaque pixels: `#111111` and `#f4f1ea` (or transparent).
- [ ] **Step 2:** Run it, then verify with a one-liner using sharp: every pixel with alpha > 0 is `#111111` or `#f4f1ea` (allow anti-aliasing only if alpha < 255). Expected: prints `ink ok` and the count of each color.
- [ ] **Step 3:** Open `public/assets/avatar_ink.png` and look at it: the face must read clearly (eyes, glasses, smile). Tune thresholds until it does. Return the image path in the report.
- [ ] **Step 4:** Commit `Book: inked black-and-white avatar`.

### Task 4: Ink kit and paper styles

**Files:**
- Create: `src/book/ink.tsx`
- Modify: `src/book/book.css`

**Interfaces:**
- Consumes: `wobblyRectPath`, `hashSeed` (Task 2); `Variant` (Task 1).
- Produces (all from `src/book/ink.tsx`):
  - `InkDefs()`: one hidden `<svg>` with the `#rough` filter (`feTurbulence baseFrequency≈0.03` + `feDisplacementMap scale≈2`) and screentone `<pattern>`s `#tone-light`, `#tone-mid`, `#tone-dark`, `#hatch`. Rendered once by `MangaBook`.
  - `InkPanel({ seed: string; className?: string; tone?: 'none'|'light'|'mid'|'dark'; fill?: string; children })`: measures itself (ResizeObserver), draws a `wobblyRectPath` border (stroke `currentColor`, width 3, filter `url(#rough)`), optional screentone or flat `fill` (flat fills only allowed in color variant), content on top.
  - `Bubble({ tail?: 'left'|'right'|'down'; shout?: boolean; children })`: hand-drawn speech bubble (oval wobbly path; `shout` = spiky burst).
  - `SpeedLines({ className?: string; radial?: boolean })`, `Sfx({ children; className? })` (Bangers, tilted, outlined text), `Caption({ children })` (narration box).
- `book.css`: `.book[data-variant="bw"]` and `[data-variant="color"]` set CSS variables `--ink`, `--paper`, `--accent-1..3` (bw: accents all `--ink`); paper grain (inline SVG noise background), page edge and spine shadow; `.font-hand` = Patrick Hand.

- [ ] **Step 1:** These pieces are visual, so they are checked by eye, not unit tests. Add a temporary dev-only gallery: when `location.hash === '#kit'`, `BookApp` renders every ink piece in both tones. Run `npm run dev` and screenshot `/bw/#kit` and `/color/#kit`. Expected: borders visibly hand-wobbly, no straight CSS borders, bw has no flat grey or color.
- [ ] **Step 2:** `npm run lint`. Expected: pass. Commit `Book: ink kit and paper styles`.

### Task 5: Page renderers

**Files:**
- Create: `src/book/BookPageView.tsx` (switch on `page.kind`), and one file per kind under `src/book/pages/`: `Cover.tsx`, `Contents.tsx`, `Journey.tsx`, `Training.tsx`, `Projects.tsx`, `Skills.tsx`, `Contact.tsx`, `Back.tsx` (`blank` renders empty paper with a page number)
- Modify: `src/types/portfolio.ts`, `src/i18n/en.ts`, `src/i18n/fr.ts` (add `book: { contents: string; prev: string; next: string; page: string; turnHint: string }`)

**Interfaces:**
- Consumes: `BookPage`, `ChapterKey`, `CHAPTER_ORDER`, `chapterStart` (Task 2); ink kit (Task 4); `PERSONAL_INFO.avatarSrc` / `avatarInkSrc` (Task 3); `EmailModal` from `src/components/EmailModal.tsx`; `useLang`.
- Produces: `BookPageView({ page: BookPage; index: number; variant: Variant; pages: BookPage[]; onGoTo: (pageIndex: number) => void; onOpenResume: () => void; onOpenEmail: () => void })`. Every page fills its box (fixed aspect 1 : 1.414, set by the shell) and shows its page number at the bottom corner (`index`, cover and back excepted).

Content per page as in the spec's "The book" list. Cover: avatar (`avatarInkSrc` in bw, `avatarSrc` in color), name, `manga.vol`, `manga.role`, `manga.bubble` in a `Bubble`, buttons Resume (`onOpenResume`) and `manga.cta` (go to contents). Contents: each `CHAPTER_ORDER` entry with its `manga.chapters` title (`journey` → `chapters.journey`) and page number, clickable (`onGoTo(chapterStart(...))`). Journey: per experience a panel with period, role, company, `summary` in a `Bubble`, first 3 `technologies`; `opensChapter` pages show a big chapter title. Training: `manga.training` + `c.education`. Projects: per project a panel with `SpeedLines`, `title`, `manga.taglines[id]` (fallback `summary`), up to 4 `stack`, `links` as anchors (`target=_blank rel=noreferrer`). Skills: `c.skillCategories`, `CORE_SKILLS` drawn solid ink (bw) / accent fill (color). Contact: `manga.contactTitle` shout `Bubble`, availability line, buttons Write to me (`onOpenEmail`), LinkedIn, GitHub. Back: `manga.end`, © year + name.

- [ ] **Step 1:** Add the `book` strings to the type and both languages; `npm run lint` passes.
- [ ] **Step 2:** Implement the renderers. Temporary: `BookApp` with hash `#pages` renders every page of `buildPages(c)` stacked vertically at 560×792 for review.
- [ ] **Step 3:** Screenshot `/bw/#pages` and `/color/#pages` in EN and FR. Expected: no text clipped or overflowing a page; bw has only ink/paper/screentone. If French overflows, lower `experiencesPerPage`/`projectsPerPage` or tighten type.
- [ ] **Step 4:** `npm run lint && npx vitest run`. Commit `Book: page renderers`.

### Task 6: The book shell and page turning

**Files:**
- Create: `src/book/MangaBook.tsx`, `src/book/useBookScroll.ts`, `src/book/BookControls.tsx`
- Modify: `src/book/BookApp.tsx` (render `MangaBook`; remove the `#kit` / `#pages` dev views), `src/book/book.css`

**Interfaces:**
- Consumes: everything above.
- Produces: `MangaBook({ variant: Variant; onOpenResume: () => void })`; `useBookScroll(views: number): { view: number; turn: number; goToView: (v: number) => void }` (reads `window.scrollY` / max scroll on scroll with rAF, writes via `window.scrollTo({ top: scrollTopForView(...), behavior })`, `behavior: 'auto'` under reduced motion).

Behavior:
- Layout: `<div class="book" data-variant>` with a scroll track of height `views × 100vh`; inside, a `position: sticky; top: 0; height: 100vh` stage that centers the book (page aspect 1 : 1.414, as big as fits with room for the control bar). `spread = matchMedia('(min-width: 1024px)')`, live.
- Snap: after scrolling stops for 150 ms, if `turn` is not 0, `goToView(round(view + turn))`.
- Turning (spread): show `pagesForView(view)`; the turning leaf sits on the right half, `transform-origin: left center`, `rotateY(−180 × turn deg)`, front = right page of `view`, back (`rotateY(180deg)`, `backface-visibility: hidden`) = left page of `view+1`; under the leaf on the right = right page of `view+1`. Perspective ~2000px, a shadow gradient whose opacity follows `sin(π × turn)`. Single: the current page is the leaf turning around its left edge (`rotateY(−110 × turn deg)`, fading out past 0.6), next page underneath. Reduced motion: no rotation, opacity cross-fade by `turn`.
- Input: ArrowRight/PageDown/Space → next view; ArrowLeft/PageUp/Shift+Space → previous; Home/End; horizontal swipe > 50px on the stage; click on the outer 15% of the right/left page → next/previous. All go through `goToView`.
- `BookControls`: fixed bottom bar: previous, `book.page` x / n, next, EN/FR switch, Resume. Buttons have `aria-label`s from `book`.
- Hash: on load, `chapterFromHash(location.hash)` → jump (no animation) to `viewForPage(chapterStart(...))`. When the current page's chapter changes, `history.replaceState` the hash (cover/contents → no hash).
- Resize across 1024px and EN↔FR switch: remember the first visible page index (or chapter on language switch), rebuild, then jump to its view without animation.
- Every page element not in the current visible set gets `inert` and `aria-hidden`.
- `EmailModal` state lives in `MangaBook`.

- [ ] **Step 1:** Implement `useBookScroll`, `MangaBook`, `BookControls`.
- [ ] **Step 2:** `npm run lint && npx vitest run && npm run build && node scripts/check-dist.mjs`. Expected: all pass, `dist ok`.
- [ ] **Step 3:** In the browser at 1280×800 and 390×844, for `/bw/` and `/color/`: scroll through the whole book (every page reachable, leaf follows the scroll, settles on whole pages); arrows, swipe, corner click, controls, contents links work; open `/bw/#skills` → opens at Abilities; switch EN↔FR on the Journey chapter → still on Journey; resize 1280→900 on a middle page → same page shown; Tab never lands on a hidden page; Write to me opens the email popup; Resume opens the resume. Save screenshots of the cover and one spread per variant and report their paths.
- [ ] **Step 4:** Commit `Book: page-turning shell and controls`.

### Task 7: Final check

- [ ] **Step 1:** `git diff --stat main -- index.html src/App.tsx src/main.tsx src/manga` is empty; `/` in the dev server looks as before.
- [ ] **Step 2:** `npm run lint && npx vitest run && npm run build && node scripts/check-dist.mjs`, raw output in the report.
- [ ] **Step 3:** Screenshots, EN and FR, 1280×800 and 390×844: every page of both variants. Fix any clipped text. Report paths.
- [ ] **Step 4:** Update `README.md` with one short section "Manga book trials: `/bw/` and `/color/`, code in `src/book/`". Commit `Book: readme`.
