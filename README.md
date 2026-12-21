# Mohamed Amine Bayar · Portfolio

Personal portfolio built with React, Vite and Tailwind CSS.

Live at **https://aminebayar.dev**

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## Edit content

All text lives in `src/i18n/en.ts` and `src/i18n/fr.ts` (the short manga lines are in their `manga` section). Contact details are in `src/data/portfolioData.ts`; the page is `src/manga/MangaPage.tsx`.

## Homepage: the simple version

The homepage (`index.html`) is the calm card-based version (EN/FR, light/dark), code in `src/simple/`.
The previous manga homepage is kept at `/manga/` (`manga/index.html`, code in `src/manga/`).

## Manga book trials: `/bw/` and `/color/`

The same content as a hand-drawn manga volume whose pages turn on scroll, arrow keys, swipe or a
click on a page corner, in black and white or in color. Code in `src/book/`; the home page is unchanged.

## Playable beta: `/play/`

A small town to walk through, where each building is a project, with day and night and
generated lofi music (`music.ts`). Tour stops are in `tour.ts`, hidden oranges and their facts in
`surprises.ts`. Visit counts are off until a GoatCounter code is set in `track.ts`.
Code in `src/play/`; project text comes from `src/i18n/en.ts`. Not linked from the homepage yet.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`).
