# Spec: History of the Gorillas (issue #4)

## Goal
A static, no-build website titled "History of the Gorillas" showing original cartoon SVG illustrations that chart how Gorillaz studio albums' visual identity changed from 2001 to 2023, as a vertical timeline with short factual captions.

## Scope
- Single page (`index.html`, `styles.css`, `app.js`) at repo root; inline SVGs.
- Eight studio albums: Gorillaz (2001), Demon Days (2005), Plastic Beach (2010), The Fall (2011), Humanz (2017), The Now Now (2018), Song Machine (2020), Cracker Island (2023).
- One card per album: year, title, original SVG illustration, short caption on mood and visual style change from the previous era.
- Optional before/after compare toggle between two eras.
- Deploy via GitHub Pages (workflow publishing the static files).
- Dark background, per-album bright accent colour.

## Non-goals
- Reproducing real cover art or characters' official artwork; lyrics or quoted text.
- Backend, build step, frameworks, analytics, audio.
- Non-studio releases (compilations, mixtapes, EPs).

## Acceptance criteria
1. Given the page loads, when it renders, then the title "History of the Gorillas" is shown and the page has a dark background.
2. Given the page loads, when the timeline renders, then exactly 8 album cards appear in chronological order (2001, 2005, 2010, 2011, 2017, 2018, 2020, 2023) with the titles listed in Scope.
3. Given any card, then it contains the year, title, one inline `<svg>` illustration with an accessible name (`role="img"` + `<title>`/aria-label), and a caption of 1–2 sentences.
4. Given any card after the first, then its caption describes the visual change from the previous album.
5. Given each card, then its accent colour is set via a per-album CSS custom property and no two albums share the same accent.
6. Given the compare toggle, when the user selects two albums (default: first and last) and activates compare, then both illustrations show side by side with their years; when deactivated, the timeline view returns. It is operable by keyboard and exposes its state with `aria-pressed`/`aria-expanded`.
7. Given a viewport of 360px width, then there is no horizontal scroll and cards stack in one column; at ≥900px, the timeline may use a wider layout with illustrations readable.
8. Given the site files, then no external network resources (images, fonts, scripts) are referenced; all illustrations are inline SVG, and no raster image files exist.
9. Given the captions, then they contain no lyrics or quoted text (no quotation marks other than album titles).
10. Given a user with `prefers-reduced-motion`, then any scroll-reveal/animation is disabled and content is still visible.
11. Given a push to `main`, then a GitHub Pages workflow publishes the static files without a build step.

## UX notes
- Header with title and one-line intro; sticky mini-nav of years linking to cards (anchor links).
- Cards alternate or stack; illustration on top, text below on mobile.
- No loading/empty/error states needed (static content). If JS is disabled, the full timeline still shows; only compare is hidden (progressive enhancement, content is in HTML).
- Contrast: text meets WCAG AA on dark background.
- Illustrations: simple cartoon figures (original, generic faces/shapes, mood palettes per era, e.g. 2001 gritty/pink-grey, 2005 dark green/ night, 2010 pastel ocean, 2023 neon), not copying official designs.

## Data and API changes
None. Album data lives in HTML (or a small JS array used only to build compare options; HTML remains source of truth). No migrations.

## Security and privacy
No user data, cookies, or third-party calls. Set a restrictive `<meta>` CSP (`default-src 'self'`; inline style allowed as needed). IP: only original artwork; album names/years are factual references.

## Risks and assumptions
- Illustrations are original and stylised; they evoke mood, not the real covers. Risk of looking too similar to official art: mitigate by avoiding recognisable layouts/characters.
- Caption facts are general (year, mood, style); reviewer should skim for accuracy.
- Browser-level visual testing isn't available in the worker; tests are DOM-level (Node + jsdom/happy-dom) plus a static check script for criteria 2, 3, 5, 8, 9.
- GitHub Pages must be enabled in repo settings by a person (possible "Needs human" at release).

## Repos and order of work
Only Instantiate-Sandbox/history-of-the-gorillas. Order: (1) page skeleton + data + tests, (2) SVGs for 8 albums, (3) styles/responsive/a11y, (4) compare toggle, (5) Pages workflow + README.
