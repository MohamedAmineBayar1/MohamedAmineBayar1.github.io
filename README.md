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

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`).
