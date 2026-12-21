# Playable portfolio (beta): design

Date: 2026-12-21. Approved by Amine in chat ("yes do it"). Branch: `play-beta`.

## Intent

Make recruiters remember Amine before the March 2027 internship: a tiny town to walk through,
where each building is a project. Fun within 10 seconds, and it never hides the CV.

## What it is

- Served at `/play/`, beside the other versions. English only, `noindex`, not linked from the homepage.
- A 2D town inspired by Nabeul (white walls, blue doors, orange trees, pottery, sea), drawn in
  code with the manga version's ink outlines. You play Amine: blue braids, glasses, lime turtleneck.
- Move with arrows/WASD, or tap/click a spot to walk there. The badge strip walks you to a place.
- Five places: ER (`triage-agents`), hangar (`turbofan-maintenance-agent`), library
  (`charts-for-blind-readers`), trials lab (`clinical-trial-matcher`), school (education, experience).
  Reaching a door opens a card: what was built, key results, links. Text comes from `src/i18n/en.ts`.
- ER challenge: 60 seconds, patients with the 6 FRENCH levels, 4 beds. Level 1 only in resuscitation,
  fast track only for levels 4 and 5. Then a small scoring rule plays the same patients and the two
  scores are compared. Labelled as a simplified demo, with the real results beside it.
- Each visit earns a badge; all five trigger a small celebration with "Write to me" and "View CV".
- "View CV", "Contact" and "Skip the game" are always visible.

## Non-goals and anti-goals

- No sound, leaderboard, backend, new dependency, homepage change or deployment.
- Failure even if it works: a recruiter gets stuck, cannot find the CV, or reads the demo's score as
  the real system's result.

## Approaches

1. Exploration only: shows everything, little challenge.
2. ER challenge only: original, covers one project.
3. **Both, kept small (picked).**

How it is drawn (builder's call): canvas 2D for the town, React for every card and button, so text stays
readable, focusable and selectable. A game engine (Phaser) was ruled out: about 1 MB for five buildings.

## Constraints

- Keyboard and touch both work; from 360 px wide. Reduced motion: no ambient animation or confetti,
  and badge clicks jump instead of walking.
- The Medis internship is left out, as in the current CV.
- `npm run lint`, `npm test`, `npm run build` pass. Other pages render as before.

## Update after Amine's first play (2026-12-21)

- The ER challenge is removed; the ER is a project building like the others.
- The character has Amine's real dark curls instead of the blue braids.
- Calm lofi music, generated with Web Audio. On by default, but it starts with the first tap or key
  because browsers block sound before that; a mute button is always visible and remembered.
- Day and night, sharing the site's light/dark setting (`theme`).

## Second update (2026-12-21)

- 30-second tour: walks past all five buildings, one key result each; pause, read more, end.
- Each card opens with a small moving picture of what the project does; it plays once, with replay.
- Surprises: two cats to pet and five hidden oranges with facts taken from the site and CV.
- Visit counts through GoatCounter, off until Amine adds an account code. No French version.

## Japanese theme (2026-12-21)

- Replaces the Nabeul look: cherry trees with drifting petals, tiled roofs, paper windows, door
  curtains in kanji, a torii gate, stone lanterns, raked gravel and a pagoda library.
- Music is "Sakura Sakura" (traditional, public domain) on a generated bamboo flute and koto.
- The hidden oranges are now paper cranes. Visit counts are removed.
- After Amine's review: plain boat sails, the Tunisian flag back on the school, and a slower, softer
  song led by the flute.
- Speed: still things are painted once and reused (`draw/cache.ts`), fixed night lights are baked into
  one picture, and slow machines draw fewer pixels. Measured on an Intel UHD laptop chip at 1920 x 1000:
  17-20 fps before, 80-95 after.
- The music starts quieter. Hovering the music button (or tapping it) shows a volume slider with mute; the choice is remembered.
