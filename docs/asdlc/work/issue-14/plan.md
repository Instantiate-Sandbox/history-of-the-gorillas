# Add "The Mountain" (2026) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a ninth album card, "The Mountain" (2026), to the static timeline site with nav, compare, intro, CSS accent and README kept consistent.

**Architecture:** Static HTML/CSS/JS, no build. `app.js` builds compare options from cards, so it needs no change. Tests (`node --test tests/`, jsdom) are updated first to expect 9, then markup/CSS/README make them pass.

**Tech Stack:** HTML, CSS, vanilla JS, node:test + jsdom. Run `pnpm test`.

**Spec:** `docs/asdlc/work/issue-14/spec.md`

## Global Constraints
- Intro starts exactly "Nine studio albums, 2001 to 2026"; README says "2001 to 2026" and "Nine cards".
- New card `id="album-2026"`, year "2026", title "The Mountain", last in `#timeline`; nav link `<a href="#album-2026">2026</a>` last in `#year-nav`.
- SVG: `role="img"`, `aria-labelledby="t-2026"`, `<title id="t-2026">Illustration for The Mountain</title>`, `viewBox="0 0 320 200"`, >= 6 shapes, 3 `.gorilla-skin` circles each followed by two `fill="#111"` eye circles then a mouth path, uses `var(--accent)`, no `<image>`, markup unique.
- Caption: 1-2 sentences, no double quotes, matches change-word regex (`from`, `move`, ...), no 4-digit year, no "track"/"guest"/"feat"/"label". Suggested: "Visuals move from the neon island to a cool, quiet mountain range under open sky, with small gorilla figures dwarfed by the peaks."
- No change to existing cards, their order, `app.js`, CSP, or dependencies. No real-album facts.
- Accent: contrast >= 4.5 vs `--bg` and `--panel`, in colour and greyscale, distinct from the 8 existing accents.

## Review Focus
- Greyscale contrast of the new accent (bwmode test) — pick a light, saturated-enough colour and run the bwmode suite.
- Accent uniqueness (`styles.test.js` Set size) — a near-duplicate of an existing hex must not be used.
- SVG `innerHTML` uniqueness across 9 cards (`assets.test.js`).
- Nav href resolution: every `#year-nav` href resolves to an element id.
- Compare view with 2026 selected renders two SVGs and the default Right is 2026.

---

### Task 1: Update tests to expect nine albums (red)

**Files:**
- Modify: `tests/helpers.js:5-8` (add `['2026', 'The Mountain']` to ALBUMS)
- Modify: `tests/app.test.js:15,19,28,37,53,81`
- Modify: `tests/assets.test.js:22,24`
- Modify: `tests/bwmode.test.js:129`
- Modify: `tests/greenskin.test.js:20,23`
- Modify: `tests/structure.test.js:15,39,51`
- Modify: `tests/styles.test.js:15`

**Interfaces:**
- Produces: `ALBUMS` with 9 entries (last `{id:'album-2026', year:'2026', title:'The Mountain'}`) used by all suites.

- [ ] **Step 1: Edit tests.** Counts 8 -> 9 (cards, options, svgs, distinct svgs, nav links, accents Set size, `accents.length >= 9`); `compare-b` default `'album-2026'`; line 37 regex `/2023/` -> `/2026/`; greenskin skins 5 -> 8 and title "8 skin circles"; rename "eight cards" -> "nine cards", "captions 2..8" -> "2..9". Add to `structure.test.js`: test `intro starts with Nine studio albums, 2001 to 2026` (`.intro` textContent startsWith), and test `2026 caption has no 4-digit year, track, guest, feat or label` (`/\b\d{4}\b|track|guest|feat|label/i` must not match). Add to `app.test.js`: with 2026 selected in compare-b, `.compare-pane svg` count is 2 (mirror the existing compare test's setup). Add to `structure.test.js`: every `#year-nav a` href resolves via `getElementById`.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL in the updated assertions only.
- [ ] **Step 3: Commit** `git commit -am "test: expect nine albums incl. 2026 The Mountain"`; checkpoint.

### Task 2: Markup — card, nav, intro

**Files:**
- Modify: `index.html` (intro line 15; nav after line 25; new `<li>` after the 2023 card, before the closing `</ol>`/`</ul>` of the timeline)

**Interfaces:**
- Consumes: ALBUMS/test expectations from Task 1.
- Produces: `#album-2026` element and `.gorilla-skin` x3 used by the CSS and compare view.

- [ ] **Step 1:** Change intro to "Nine studio albums, 2001 to 2026: ..." (rest unchanged).
- [ ] **Step 2:** Add nav link `<a href="#album-2026">2026</a>` after the 2023 link.
- [ ] **Step 3:** Append `<li><article class="card reveal" id="album-2026">` copying the 2023 card's structure (year, title, `<figure>` with SVG, caption). SVG: sky `rect`, two or three mountain `polygon`s, a `var(--accent)` sun/accent shape, three gorilla faces (circle `.gorilla-skin` + two `#111` eyes + mouth path, as in the 2001 card), distinct coordinates/colours so innerHTML is unique. Caption per Global Constraints.
- [ ] **Step 4:** Run `pnpm test`. Expected: all pass except styles/bwmode accent tests (Task 3) and README-dependent ones, if any.
- [ ] **Step 5:** Commit `feat: add 2026 The Mountain card`; checkpoint.

### Task 3: CSS accent and README

**Files:**
- Modify: `styles.css` after line 71 (add `#album-2026, [data-album="album-2026"] { --accent: <hex>; }`)
- Modify: `README.md:3` ("2001 to 2026", "Nine cards")

- [ ] **Step 1:** Choose a hex not among the 8 existing (e.g. a light cool blue-white such as `#a8e0ff`-range; pick, then compute contrast with `tests/helpers.js` `contrast()` against `--bg` and `--panel`, and check greyscale per `tests/bwmode.test.js` method). Adjust until >= 4.5 in both and distinct from other accents.
- [ ] **Step 2:** Add the rule; update README text.
- [ ] **Step 3:** Run `pnpm test`. Expected: all pass (0 failures), no tests deleted.
- [ ] **Step 4:** Commit `feat: 2026 accent and README`; checkpoint, push.

## Self-review
Spec criteria 1-11 map: 1,2,3,4,5,6 -> Tasks 1-2; 7 -> Tasks 1-2 (no app.js change); 8 -> Task 3; 9,10 -> Tasks 1-3; 11 -> Task 3.
