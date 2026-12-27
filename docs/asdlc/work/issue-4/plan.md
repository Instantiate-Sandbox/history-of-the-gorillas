# History of the Gorillas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, no-build, dark-themed single page with 8 original inline-SVG album cards charting Gorillaz studio albums' visual identity 2001–2023, plus a compare toggle and a GitHub Pages deploy.

**Architecture:** `index.html` holds all content (HTML is the source of truth, so the page works without JS). `styles.css` themes it with per-album CSS custom properties. `app.js` is a small progressive enhancement: compare toggle and scroll-reveal. Tests run on Node's built-in `node:test` with `jsdom` as the only devDependency. They parse the real `index.html`.

**Tech Stack:** HTML, CSS, vanilla JS (ES modules not needed), Node `node:test`, jsdom (pnpm devDependency), GitHub Actions Pages.

**Spec:** `docs/asdlc/work/issue-4/spec.md`

## Global Constraints

- Title text: "History of the Gorillas"; dark background.
- Exactly 8 cards, in this order, ids `album-2001` … : Gorillaz (2001), Demon Days (2005), Plastic Beach (2010), The Fall (2011), Humanz (2017), The Now Now (2018), Song Machine (2020), Cracker Island (2023).
- Each card: year, title, one inline `<svg role="img">` with `<title>`, caption of 1–2 sentences. Cards 2–8 captions describe the change from the previous album.
- Accent per card via `--accent` custom property set in CSS per `#album-YYYY`; all 8 distinct.
- No external resources (no http(s) URLs in src/href/url()), no raster image files, no fonts or scripts from elsewhere.
- Captions have no quotation marks (`"`, `“`, `”`) and no lyrics.
- Meta CSP: `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:`.
- Mobile 360px: single column, no horizontal overflow. `prefers-reduced-motion` disables animation and content stays visible.
- No build step. Files at the repo root: `index.html`, `styles.css`, `app.js`.
- WCAG AA text contrast on dark background.
- Original artwork only: no recognisable official cover layouts or characters.

## Review Focus

- JS disabled or `app.js` failing to load: all 8 cards stay visible (reveal must not hide content by default; hide only after JS adds a class). Test in Task 4.
- Compare with the same album picked twice: it shows both panes without error, or the selects prevent it. Test in Task 4.
- Compare toggled on and off repeatedly: state does not leak and the timeline returns. Test in Task 4.
- Compare opened and closed by keyboard (Enter/Space on a native `<button>`): `aria-pressed` and `aria-expanded` stay in sync. Test in Task 4.
- Nav anchor links that point to missing ids (typo): every nav `href="#x"` resolves to an element. Test in Task 1.

---

### Task 1: Skeleton, test harness, structural tests

**Files:**
- Create: `package.json`, `tests/helpers.js`, `tests/structure.test.js`, `index.html`, `styles.css` (empty stub), `app.js` (empty stub), `.gitignore` (`node_modules`)
- Test: `tests/structure.test.js`

**Interfaces:**
- Produces: `tests/helpers.js` exports `loadDom(): JSDOM`, which parses `index.html` from the repo root and does not run scripts, and `ALBUMS: {id:string, year:string, title:string}[]` (the 8 above, in order). `index.html` card markup is `<article class="card" id="album-YYYY"><header><span class="year">YYYY</span><h2 class="title">…</h2></header><figure><svg role="img" aria-labelledby="t-YYYY"><title id="t-YYYY">…</title>…</svg></figure><p class="caption">…</p></article>` inside `<ol id="timeline">` (each card wrapped in an `<li>`). `<nav id="year-nav">` holds 8 `<a href="#album-YYYY">YYYY</a>`.

- [ ] **Step 1: Write failing tests** in `tests/structure.test.js` using `node:test`. Tests are named:
  - `title and dark background`: `h1` text is "History of the Gorillas"; `styles.css` sets a `background` on body whose colour has luminance below 0.1. This is a simple hex parse of the `--bg` variable.
  - `eight cards in chronological order with titles`: `#timeline .card` ids/years/titles equal `ALBUMS`.
  - `card anatomy`: each card has `.year`, `.title`, exactly one `svg[role=img]` with a non-empty `title`, and a `.caption`.
  - `caption length`: each caption has 1–2 sentences (split on `/[.!?]+\s/`, count 1–2).
  - `captions 2..8 mention change`: each caption of cards 2–8 contains one of `/\b(shift|turn|move|swap|trade|strip|darker|brighter|softer|louder|from|after|replace|bolder|cooler|warmer)/i`. This is a weak heuristic; the real check is human review.
  - `no quotes in captions`: no `"`, `“`, `”` in caption text.
  - `nav anchors resolve`: every `#year-nav a` href maps to an existing id and there are 8.
  - `csp meta present`: matches the Global Constraints value.
- [ ] **Step 2:** `pnpm add -D jsdom && node --test tests/` → FAIL (no cards).
- [ ] **Step 3:** Implement `package.json` (`"scripts": {"test": "node --test tests/"}`, `private: true`) and `index.html` with `<h1>`, intro line, nav, CSP meta, and 8 cards. Each has real captions (factual, mood and style change, no quotes) and a placeholder `<svg role="img" viewBox="0 0 320 200"><title>…</title><rect/></svg>`. Link `styles.css` and `<script src="app.js" defer>`. Link nothing external.
- [ ] **Step 4:** `pnpm test` → PASS (body background test passes once Task 3 adds styles; put a minimal `:root{--bg:#0b0b12} body{background:var(--bg);color:#eee}` in `styles.css` now).
- [ ] **Step 5:** `git add -A && git commit -m "feat: page skeleton, captions and structural tests"`

### Task 2: Original SVG illustrations for 8 albums

**Files:**
- Modify: `index.html` (replace the 8 placeholder SVGs)
- Create: `tests/assets.test.js`
- Test: `tests/assets.test.js`

**Interfaces:**
- Consumes: the card markup from Task 1.
- Produces: each SVG uses `viewBox="0 0 320 200"` and `fill`/`stroke` via `currentColor` or `var(--accent)` plus fixed mood palette colours. There are no `<image>` or `<use href="http…">` elements.

- [ ] **Step 1: Write failing tests** `tests/assets.test.js`:
  - `no external references`: scan `index.html`, `styles.css` and `app.js` for `/(https?:)?\/\/[^\s"')]+/` outside the SVG xmlns attribute and the repo's own comments. Expect none (strip `xmlns="http://www.w3.org/2000/svg"` first).
  - `no raster files`: `git ls-files` (or fs walk excluding node_modules) has no `.png/.jpg/.jpeg/.gif/.webp/.ico`.
  - `svgs are non-trivial and distinct`: each SVG has ≥ 6 child shapes, and the 8 SVG `innerHTML` strings are all different.
  - `no <image> tags`.
- [ ] **Step 2:** `pnpm test` → FAIL (placeholders have too few shapes).
- [ ] **Step 3:** Draw 8 cartoon SVGs, original generic faces/shapes, mood per era: 2001 gritty pink-grey; 2005 dark green night; 2010 pastel ocean/plastic island; 2011 muted road-trip dusk; 2017 chaotic neon collage; 2018 calm sunset; 2020 episodic multi-panel; 2023 neon island. Use simple primitives (circle, rect, path, polygon). Keep each SVG under about 2KB.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** `git commit -am "feat: original inline SVG illustrations"`

### Task 3: Styles, responsive layout, accessibility

**Files:**
- Modify: `styles.css`, `index.html` (the `.reveal` hook class is added by JS in Task 4, not here)
- Create: `tests/styles.test.js`
- Test: `tests/styles.test.js`

**Interfaces:**
- Consumes: ids `album-YYYY` from Task 1.
- Produces: CSS custom properties `--bg`, `--fg`, `--accent`; classes `.card`, `.reveal` (hidden only when `html.js` is present), `.compare-view`. `.card` has no fixed width beyond `max-width:100%`. `.is-compare` hides `#timeline` (used in Task 4).

- [ ] **Step 1: Write failing tests** `tests/styles.test.js` (regex over the CSS text):
  - `each album sets a distinct --accent`: for each of the 8 ids, find a rule `#album-YYYY{…--accent:#xxxxxx…}`. Collect them and assert 8 unique values.
  - `accent contrast`: each accent on `--bg` has contrast ≥ 4.5 (implement a small `contrast(hex1, hex2)` helper in `tests/helpers.js`). Also check `--fg` on `--bg` ≥ 4.5.
  - `reduced motion block`: the CSS contains `@media (prefers-reduced-motion: reduce)` that sets `animation: none` and `transition: none` and `.reveal` to `opacity:1; transform:none`.
  - `reveal hidden only under html.js`: no bare `.reveal{opacity:0` rule. The hide rule must be `html.js .reveal:not(.in)` (the progressive-enhancement guarantee).
  - `mobile safety`: CSS contains `svg{max-width:100%;height:auto}` (or equivalent), `.card{…min-width:0}`, `overflow-wrap`. At ≥900px a `@media (min-width: 900px)` block exists.
  - `sticky nav`: `#year-nav` has `position: sticky`.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Write `styles.css`: dark theme, sticky nav that wraps or scrolls inside itself (`overflow-x:auto` on the nav only, not the page), single-column cards, a two-column alternating layout at ≥900px, focus-visible outlines, the reduced-motion block, `.reveal` rules, and `.is-compare` plus compare pane styles. Pick 8 distinct bright accents.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** `git commit -am "feat: dark responsive styles with per-album accents"`

### Task 4: Compare toggle and reveal enhancement (app.js)

**Files:**
- Modify: `app.js`, `index.html` (add the compare controls block)
- Create: `tests/app.test.js`
- Test: `tests/app.test.js`

**Interfaces:**
- Consumes: card markup (Task 1), CSS classes (Task 3).
- Produces: markup in the HTML `<section id="compare" hidden>` containing `<button id="compare-toggle" aria-pressed="false" aria-expanded="false" aria-controls="compare-view">`, `<select id="compare-a">`, `<select id="compare-b">`, `<div id="compare-view" hidden>`. `app.js` exports nothing and self-initialises on DOMContentLoaded. A testable function `window.GorillasApp.init(document)` is exposed, so tests can call it after loading with `runScripts: "outside-only"`. Calling `init` twice must not double-bind.
- JS behaviour: adds `js` class to `<html>`; unhides `#compare`; fills the selects from the cards (default a = first, b = last); on toggle, builds two panes in `#compare-view`, each with the year, the title and a clone of that card's SVG, then hides `#timeline` (adds `is-compare` on `<body>`) and unhides the view. The toggle sets `aria-pressed` and `aria-expanded` to the same boolean; on toggle off it clears the view and restores the timeline. Changing a select while active re-renders. A reveal IntersectionObserver is used only if `window.IntersectionObserver` exists and reduced motion is not preferred; otherwise all `.reveal` elements get `.in` immediately.

- [ ] **Step 1: Write failing tests** `tests/app.test.js` (jsdom, scripts evaluated manually):
  - `without init, all 8 cards are visible and compare is hidden`: the DOM has no `js` class, `#compare` has `hidden`, and `#timeline` has 8 cards. This is the JS-disabled case.
  - `init unhides compare and sets defaults`: a=2001, b=2023, toggle is `aria-pressed=false`.
  - `toggle on shows two panes with years and svgs`: `#compare-view` has 2 `svg` and the text 2001 and 2023. `aria-pressed` and `aria-expanded` are both `true`; `#timeline` is hidden (body has `is-compare`).
  - `toggle off restores the timeline`: attributes are back to `false`, the view is empty and hidden. Repeat on/off 3 times and the end state is clean (no leaked panes).
  - `same album in both selects does not throw`: a=b=2005 → two panes render.
  - `changing a select while active re-renders`.
  - `keyboard operable`: `#compare-toggle` is a `BUTTON` element (native Enter/Space activation); assert `tagName` and that a `click()` works.
  - `init twice does not double bind`: after two `init` calls, one click toggles to on, not back to off.
  - `reduced motion: reveal elements get .in immediately` when `matchMedia('(prefers-reduced-motion: reduce)').matches` is stubbed true.
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Implement `app.js` as above (about 80 lines of vanilla JS, no deps). Add the `#compare` section markup and `class="reveal"` to the cards in `index.html`. Do not add `hidden` handling that depends on JS to show cards.
- [ ] **Step 4:** `pnpm test` → PASS, all suites.
- [ ] **Step 5:** `git commit -am "feat: compare toggle and reveal enhancement"`

### Task 5: Pages workflow, README, final checks

**Files:**
- Create: `.github/workflows/pages.yml`, `tests/deploy.test.js`
- Modify: `README.md`
- Test: `tests/deploy.test.js`

**Interfaces:**
- Consumes: the root static files.
- Produces: a workflow triggered on `push` to `main` plus `workflow_dispatch`, with `permissions: {contents: read, pages: write, id-token: write}`. It uses `actions/checkout`, `actions/configure-pages`, `actions/upload-pages-artifact` (path `.`, after copying only `index.html styles.css app.js` into `_site/` and uploading `_site`), and `actions/deploy-pages`. It has no build or install step.

- [ ] **Step 1: Write failing tests** `tests/deploy.test.js`: `workflow exists and triggers on main push`; `workflow has no npm/pnpm/build step` (no `pnpm`, `npm`, `build` strings in `run:` lines); `workflow publishes only the three static files` (so `node_modules` and `tests` are not deployed).
- [ ] **Step 2:** `pnpm test` → FAIL.
- [ ] **Step 3:** Write the workflow (YAML text-parsed in tests, no yaml dep). Update the README with what the site is, local viewing (open `index.html`), `pnpm test`, the IP note (original artwork, no official art), and a note that GitHub Pages must be set to "GitHub Actions" source in repo settings.
- [ ] **Step 4:** `pnpm test` → all PASS. Run `grep -rn "http" index.html styles.css app.js` and confirm only the SVG xmlns, if any.
- [ ] **Step 5:** `git add -A && git commit -m "feat: Pages workflow and README"`

## Self-Review Notes

- Spec coverage: AC1–3, 5, 8, 9 → Tasks 1–3; AC4 → Task 1 (heuristic) plus human review; AC6, 10 → Tasks 3–4; AC7 → Task 3 (CSS-level checks only; no browser here); AC11 → Task 5.
- Needs human at release: enable Pages (source: GitHub Actions); skim captions for accuracy; visual check of 360px and ≥900px layouts, since no browser is available in the worker.
