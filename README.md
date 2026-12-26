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

## Homepage: projects in orbit

Eight project cards circle a portrait; scrolling lines them up, a click opens one. Drawn with plain WebGL 2
(`src/orbit/scene.ts`, `shaders.ts`), layout maths in `pose.ts`, card pictures drawn by code in `art.ts`.
Project text comes from `src/i18n/en.ts`; the order and short names are in `items.ts`. English only, dark only.

## Former homepage: `/classic/`

The calm card-based version (EN/FR, light/dark), `classic/index.html`, code in `src/simple/`. Linked from the footer.
The previous manga homepage is kept at `/manga/` (`manga/index.html`, code in `src/manga/`).

## Manga book trials: `/bw/` and `/color/`

The same content as a hand-drawn manga volume whose pages turn on scroll, arrow keys, swipe or a
click on a page corner, in black and white or in color. Code in `src/book/`; the home page is unchanged.

## Playable beta: `/play/`

A small Japanese town in cherry blossom season to walk through, where each building is a project, with day and night and
"Sakura Sakura" played live by code (`music.ts`). Tour stops are in `tour.ts`, hidden paper cranes and their facts in
`surprises.ts`.
Code in `src/play/`; project text comes from `src/i18n/en.ts`. The homepage offers it in a welcome popup
(`src/orbit/Welcome.tsx`, once per browser tab) and from its top bar.

## Visit counts

Each page loads [GoatCounter](https://www.goatcounter.com) (no cookies). The homepage also counts CV opens, project
opens and contact clicks through `src/track.ts`. To leave your own visits out, open
`https://aminebayar.dev/#toggle-goatcounter` once in each browser you use.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`).
