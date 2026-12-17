# Simple version of the portfolio: design

Date: 2026-12-17. Approved by Amine in chat ("do it and dont replace it yet").

## Intent

A calm, simple, professional version of the site, modeled on the "Folioxa" Framer template the
user showed: light grey page, floating white nav bar, rounded white cards with soft shadows, one
accent color, a rounded sans font. The goal is that a recruiter takes in the profile in a few
seconds. It must not replace the manga homepage yet: it lives beside it at `/simple/`, so the user
can compare before choosing.

## Goals

- New entry `simple/index.html` → served at `aminebayar.dev/simple/`, built by Vite like `bw/` and `color/`.
- Same content as the main site, read from `src/i18n/en.ts` / `fr.ts` and `src/data/portfolioData.ts`. No text is duplicated.
- English / French switch, light / dark mode (same `theme` and `lang` localStorage keys, same no-flash inline script as `index.html`).
- Reuses `ResumeModal` (CV popup) and `EmailModal` (email popup with copy button).
- Responsive down to 360 px wide; keyboard reachable; honors reduced motion.

## Non-goals and anti-goals

- No change to the manga homepage, `/bw`, `/color`, or the content files beyond new UI-string keys the simple version needs (added in both languages).
- No "Services", "Pricing", "Book a free call", "slots available": freelancer wording does not fit an internship search.
- No new dependencies. No heavy animation. Failure even if it works: it looks like a generic template with the manga styling bolted on, or the text differs from the main site.

## Layout (top to bottom)

1. **Floating nav bar**: white rounded card, centered, max ~980 px. Left: "AB" logo tile in the accent color + "Amine Bayar". Links: Home, Projects, Experience, Skills. Right: EN/FR toggle, theme toggle, bordered "Contact" button (opens the email popup). On mobile, links collapse into a menu button.
2. **Hero**: two cards side by side (stacked on mobile).
   - Left card: photo (`/assets/amine_orange_hoodie_transparent.png`) on a soft rounded panel, name, role "AI Engineer", round icon button that opens the email popup.
   - Right card: pill "● Open to a 6-month PFE · from Feb 2027" (green dot); headline "Hi, I'm [small rounded avatar tile] Amine Bayar / I'm an **AI Engineer** (accent color) / building LLM agents …" from the existing hero text; short paragraph; buttons: dark "View my CV →" (CV popup) and outlined "Write to me" (email popup); GitHub and LinkedIn icon links.
3. **"Worked with"** strip: muted small label, then ESPRIT and WeDo Consult as quiet text marks.
4. **Projects**: pill eyebrow "My Projects", large centered title "My Latest Projects". Two-column grid of cards: header row with title left and "/2026" year right, then a large rounded cover panel, then the summary, 2–3 metrics, stack chips and links. Personal projects first (Clinical Trial Matcher, Footage Finder, Episodle), then internship projects. There are no screenshots, so each cover is a designed panel: dark or accent gradient, project title in large type, the key metric, and stack tags. An optional `image` field can replace the cover later.
5. **Experience**: cards in a vertical list: role, company, period, summary, technology chips.
6. **Skills**: one card per category with chips; core skills highlighted in the accent color.
7. **Education and languages**: two small cards.
8. **Contact**: one wide dark card with a big line ("Let's build something measurable"), email button (popup), CV button, LinkedIn and GitHub.
9. **Footer**: small muted credit and "Back to top".

## Visual system

- Light: page `#f4f4f2`, cards `#ffffff`, text `#111318`, muted `#6b7080`, hairline `#e7e6e1`, shadow `0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.05)`.
- Dark: page `#0b0d12`, cards `#12151c`, text `#e9ebf0`, muted `#9aa1b0`, hairline `#262b36`, shadows replaced by the hairline border.
- Accent: manga red `#ef3b2d` (keeps the brand), used for the headline role, logo tile, core skill chips and focus rings. Buttons are near-black (white in dark mode).
- Font: Outfit (Google Fonts, rounded geometric sans like the reference) for headings and body; JetBrains Mono for years and small labels.
- Radius: cards 24 px, inner panels 18 px, pills fully rounded.
- Motion: a short fade-up on scroll for cards, disabled under reduced motion.

## Approaches considered

- **New entry page beside the others (chosen).** `simple/index.html` + `src/simple/`, like `bw/` and `color/`. Nothing on the live homepage changes, and switching later is a one-line change in the entry.
- Theme switch inside the main page: mixes two designs in one component tree and risks the manga page.
- Separate repo: duplicates content and deployment.

## Left to the builder

Exact spacing, the cover gradients per project, the mobile menu, and how metrics render inside cards, within the rules above.

## Notes found while designing (not in scope)

- `resumePdfPath` still points to the old resume2 PDF; the site's CV popup shows the old CV.
- `en.ts` / `fr.ts` still list the Medis web internship and project, which the CV dropped.
