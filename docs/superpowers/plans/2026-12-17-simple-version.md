# Simple Version Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A calm card-based version of the portfolio at `/simple/`, beside the manga homepage, in EN/FR and light/dark.

**Architecture:** A fourth Vite entry (`simple/index.html` → `src/simple/main.tsx`) like `bw/` and `color/`. Components in `src/simple/` read all text from the existing `Content` (`src/i18n/en.ts`, `fr.ts`) through `useContent()`, plus a new `simple` block of UI strings. Pure helpers in `src/simple/model.ts` are unit-tested with vitest.

**Tech Stack:** React 19, TypeScript, Tailwind 4 (`@theme` tokens), lucide-react, motion, vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-17-simple-version-design.md`

## Global Constraints

- Do not change `index.html`, `src/App.tsx`, `src/manga/`, `src/book/`, `bw/`, `color/`. Content files change only by adding the `simple` block in both languages.
- No new npm dependencies. Font: Outfit from Google Fonts, loaded in `simple/index.html` only.
- Accent `#ef3b2d`. Light: page `#f4f4f2`, card `#ffffff`, text `#111318`, muted `#6b7080`, line `#e7e6e1`. Dark: page `#0b0d12`, card `#12151c`, text `#e9ebf0`, muted `#9aa1b0`, line `#262b36`.
- Card radius 24 px, inner panels 18 px, pills fully rounded. Light shadow `0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.05)`; dark uses the line border instead.
- Same `theme` / `lang` localStorage keys and the same no-flash inline theme script as `index.html`.
- No freelancer wording: no "Services", "Pricing", "Book a call", "slots".
- Every interactive element reachable by keyboard with a visible focus ring; fade-ups disabled under `prefers-reduced-motion`.
- Commands: `npm run lint`, `npm test`, `npm run build`.

## Review Focus

- Switching to French: every visible string changes; nothing stays hard-coded in English (test: `simple` keys identical in EN and FR, no empty strings).
- A project with no `links` and no `metrics` (e.g. some internship projects): its card still renders without empty rows (test in Task 2).
- 360 px wide phone: nav collapses to a menu button, hero cards stack, no horizontal scroll (checked in the final browser pass).
- Dark mode on first load: no white flash; cards use the line border (checked in the final browser pass).
- Long French titles in the project card header don't push the year off the card (year has `shrink-0`, title wraps).

---

### Task 1: Entry, tokens, strings and nav

**Files:**
- Create: `simple/index.html`, `src/simple/main.tsx`, `src/simple/simple.css`, `src/simple/SimpleApp.tsx`, `src/simple/Nav.tsx`, `src/simple/model.ts`, `src/simple/model.test.ts`
- Modify: `vite.config.ts` (add `simple: path.resolve(__dirname, 'simple/index.html')`), `src/types/portfolio.ts`, `src/i18n/en.ts`, `src/i18n/fr.ts`

**Interfaces:**
- Produces: `Content['simple']` with keys `openTo` ("Open to a 6-month PFE · from Feb 2027" / "Disponible pour un PFE de 6 mois · dès février 2027"), `hi` ("Hi, I'm" / "Bonjour, je suis"), `iAm` ("I'm an" / "Je suis"), `role` ("AI Engineer" / "ingénieur IA"), `viewCv`, `writeToMe`, `workedWith`, `projectsPill`, `projectsTitle` ("My Latest Projects" / "Mes derniers projets"), `experienceTitle`, `skillsTitle`, `educationTitle`, `languagesTitle`, `contactTitle` ("Let's build something measurable" / "Construisons quelque chose de mesurable"), `menu`, `nav: Record<'home'|'projects'|'experience'|'skills'|'contact', string>`.
- Produces: `export function simpleKeysMatch(a: Content, b: Content): boolean` in `model.ts`.
- Produces: `<SimpleApp />` renders `LangProvider` > `Nav` + sections + `ResumeModal` + `EmailModal`; `Nav` props `{ onContact: () => void }`. Section ids: `home`, `projects`, `experience`, `skills`, `contact`.

- [ ] **Step 1: Write the failing test** in `src/simple/model.test.ts`: `simpleKeysMatch(en, fr)` is `true`, and every string in `en.simple` and `fr.simple` (nested included) is non-empty.
- [ ] **Step 2: Run** `npm test -- src/simple` → FAIL (module not found).
- [ ] **Step 3: Implement** the type, both string blocks and `simpleKeysMatch` (deep compare of key sets).
- [ ] **Step 4: Build the entry**: `simple/index.html` copies the `<head>` of `index.html` (meta, favicon, theme script) with Outfit + JetBrains Mono fonts; `simple.css` imports `../index.css` tokens and adds `--color-page`, `--color-card`, `--color-text`, `--color-subtle`, `--color-hair`, `--color-accent` with the `.dark` values above and `--font-simple: "Outfit"`. Nav per spec (floating white rounded bar, "AB" tile, links, EN/FR, theme toggle, Contact button; mobile menu below `md`).
- [ ] **Step 5: Run** `npm test`, `npm run lint`, `npm run build` → all pass and `dist/simple/index.html` exists.
- [ ] **Step 6: Commit** `Simple: entry page, tokens, strings and nav`.

### Task 2: Hero, worked-with strip and project cards

**Files:**
- Create: `src/simple/Hero.tsx`, `src/simple/Projects.tsx`, `src/simple/ProjectCard.tsx`
- Modify: `src/simple/model.ts`, `src/simple/model.test.ts`, `src/simple/SimpleApp.tsx`

**Interfaces:**
- Consumes: Task 1 strings, `PERSONAL_INFO` (`avatarSrc`, `githubUrl`, `linkedinUrl`), `c.ui.hero.sub`.
- Produces: `export function orderedProjects(c: Content): Project[]` (personal projects first in their order, then `c.projects`); `export function coverMetric(p: Project): Metric | undefined` (first metric or undefined).

- [ ] **Step 1: Failing tests**: `orderedProjects(en)` ids equal `[...en.personalProjects, ...en.projects].map(p => p.id)` and starts with `'clinical-trial-matcher'`; `coverMetric({ ...p, metrics: [] })` is `undefined`; `coverMetric(p)` equals `p.metrics[0]`.
- [ ] **Step 2: Run** `npm test -- src/simple` → FAIL.
- [ ] **Step 3: Implement** the two helpers.
- [ ] **Step 4: Build the UI** per spec sections 2–4: left photo card (`/assets/amine_orange_hoodie_transparent.png`, name, role, round send button → email popup); right card with green-dot pill, "Hi, I'm [avatar tile] Amine Bayar / I'm an **AI Engineer**", `c.ui.hero.sub`, dark "View my CV →" and outlined "Write to me", GitHub/LinkedIn icons. Worked-with: ESPRIT, WeDo Consult. Projects: pill + big centered title, 2-column grid (1 column below `md`), card header title left + `/year` right (`shrink-0`), cover panel (gradient, title, `coverMetric`, stack tags), summary, metrics row only if any, links row only if any.
- [ ] **Step 5: Run** `npm test`, `npm run lint`, `npm run build` → pass.
- [ ] **Step 6: Commit** `Simple: hero and project cards`.

### Task 3: Experience, skills, education, contact, footer

**Files:**
- Create: `src/simple/Experience.tsx`, `src/simple/Skills.tsx`, `src/simple/Contact.tsx`
- Modify: `src/simple/SimpleApp.tsx`, `README.md` (one line: `/simple/` is the simple version)

**Interfaces:**
- Consumes: `c.experiences`, `c.skillCategories`, `CORE_SKILLS`, `c.education`, `c.languages`, Task 1 strings.

- [ ] **Step 1: Build** per spec sections 5–9: experience cards (role, company, period, summary, chips); skill category cards with core skills in the accent; education and languages cards; dark wide contact card with email popup, CV popup, LinkedIn, GitHub; footer with credit and back-to-top. Fade-up via `motion` `whileInView`, respecting `MotionConfig reducedMotion="user"`.
- [ ] **Step 2: Run** `npm test`, `npm run lint`, `npm run build` → pass.
- [ ] **Step 3: Commit** `Simple: experience, skills, contact and footer`.

### Final check (Claude, not the builder)

Run the dev server, open `/simple/` at 1440 px and 360 px, in light and dark, EN and FR; click Contact, View my CV, the theme and language toggles; confirm the manga homepage is unchanged.
