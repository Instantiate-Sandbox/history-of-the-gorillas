# Black and White Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a persisted "Black and white" greyscale checkbox next to "Green gorillas".

**Architecture:** Mirror the green-skin pref: a second pref in `prefs.js` (class `bw-mode` on `<html>`), a CSS `filter: grayscale(1)` rule, a checkbox in `.toolbar`, wired in `app.js`. Contrast is verified numerically in tests.

**Tech Stack:** Vanilla JS/HTML/CSS, node:test + jsdom (`pnpm test`).

**Spec:** docs/asdlc/work/issue-9/spec.md

## Global Constraints
- Pref key `gorillas.blackAndWhite`, values `'true'`/`'false'`; class `bw-mode` on `<html>`; checkbox `#bw-mode`, label text "Black and white" (wrapping `<label>`).
- CSS rule `html.bw-mode { filter: grayscale(1); }`.
- Green skin API (`KEY, get, set, apply`) and `tests/greenskin.test.js` unchanged and passing.
- No new colours, no external references, no inline scripts; do not touch `pages.yml.template` or `deploy.test.js`.
- Contrast (greyscale luminance): text/links >= 4.5:1, control borders/focus >= 3:1.

## Review Focus
- Both prefs on: both classes present, storage keys independent (test in Task 1).
- Stored value other than exact `'true'` (`'TRUE'`, `''`, `'banana'`): off (Task 1).
- Throwing localStorage on load and toggle: no error, session toggle works (Task 1).
- Turning B&W off leaves green skin class/checkbox/storage untouched (Task 1).
- `filter` on `html` and fixed-position descendants: grep CSS for `position: *fixed`; none expected (Task 3).

---

### Task 1: B&W pref, markup and wiring (AC1-8, 10, 11)

**Files:**
- Create: `tests/bwmode.test.js`
- Modify: `prefs.js`, `index.html:27`, `app.js:66-72`, `styles.css` (end)

**Interfaces:**
- Produces: `window.GorillasPrefs.bw = { KEY: 'gorillas.blackAndWhite', get(): boolean, set(on: boolean): void, apply(doc, on?: boolean): void }` (same semantics as the green functions, class `bw-mode`).

- [ ] **Step 1: Write failing tests** in `tests/bwmode.test.js`, copying the `setup/mem/throwing/root` helpers from `tests/greenskin.test.js`, with `box = #bw-mode`. Tests:
  - `first visit: unchecked, in .toolbar, label "Black and white", no bw-mode class` (AC1)
  - `click ticks/unticks and toggles html.bw-mode` (AC2)
  - `persists 'true' / 'false' under gorillas.blackAndWhite` (AC4)
  - `stored 'true': class present after loading prefs.js only, box checked after init` (AC5)
  - `get only true for exact "true"` for `'banana'`, `''`, `'TRUE'`; throwing store gives false (AC5/6)
  - `throwing storage: init and toggle work, class toggles` (AC6)
  - `both on: both classes, both boxes enabled, storage keys independent` (AC7)
  - `bw off leaves green class, checkbox and storage unchanged` (AC8)
  - `checkbox type checkbox, labels[0] wraps it, width/height rule equals .toolbar input; Space/focus: box.focus() sets activeElement` (AC10)
  - `GorillasPrefs keeps KEY/get/set/apply for green and exposes bw.{KEY,get,set,apply}` (AC11)
- [ ] **Step 2: Run** `pnpm test` — new tests FAIL.
- [ ] **Step 3: Implement** in `prefs.js`: generalise via a small factory `makePref(key, cls)` returning `{KEY,get,set,apply}`; keep `window.GorillasPrefs = {KEY,get,set,apply}` for green (identical behaviour) plus `bw`; apply both on load. In `index.html` add `<label><input type="checkbox" id="bw-mode"> Black and white</label>` after the green label inside `.toolbar`. In `app.js` wire `#bw-mode` exactly like `#green-skin` using `prefs.bw`. In `styles.css` add `html.bw-mode { filter: grayscale(1); }` and `.toolbar { flex-wrap: wrap; gap: 1rem; }`.
- [ ] **Step 4: Run** `pnpm test` — all PASS (including unchanged greenskin tests).
- [ ] **Step 5: Commit** `feat: black and white mode toggle (#9)`; checkpoint and push.

### Task 2: CSS rule and fixed-position check (AC3)

**Files:** Test: `tests/bwmode.test.js`; Modify: `styles.css` only if needed.

- [ ] **Step 1: Add tests** `styles.css has html.bw-mode rule with filter: grayscale(1)` (regex `/html\.bw-mode\s*\{[^}]*filter:\s*grayscale\(1\)/`) and `no position: fixed in styles.css` (documents the containing-block risk).
- [ ] **Step 2: Run** `pnpm test`; both pass if Task 1 done (if fixed found, note in progress.md and mitigate).
- [ ] **Step 3: Commit** `test: bw css rule coverage (#9)`; checkpoint, push.

### Task 3: Greyscale contrast check (AC9)

**Files:** Test: `tests/bwmode.test.js` (uses `lum`, `contrast` from `tests/helpers.js`); Modify: `styles.css` for any failing pair.

**Interfaces:** Produces test helper `grey(hex): string` = hex of greyscale (luminance-weighted, `Y = 0.2126R+0.7152G+0.0722B` on gamma-encoded values, matching CSS `grayscale(1)`).

- [ ] **Step 1: Write test** `greyscale contrast`: parse `--bg`, `--fg`, `--muted`, `--panel`, the 8 album `--accent` values and the `#2d2d4a`/`#44445e` control colours from `styles.css`; assert `contrast(grey(fg), grey(bg)) >= 4.5`, same for `--muted` on `--panel`/`--bg`, each accent (links/year text) on `--bg` and `--panel` >= 4.5, control border `#44445e` on `--panel` and on `--bg` >= 3.
- [ ] **Step 2: Run** `pnpm test`; note failures.
- [ ] **Step 3: Fix** failing pairs in `styles.css` minimally (e.g. lighten `#44445e` border, or accents), no new hues; keep `styles.test.js` and `greenskin` tests passing. If a colour change is required, it applies in both modes.
- [ ] **Step 4: Run** `pnpm test` — all PASS.
- [ ] **Step 5: Commit** `fix: ensure greyscale contrast (#9)`; checkpoint, push.

### Task 4: Wrap-up

- [ ] Update `progress.md`: deploy gap note (`pages.yml.template` omits `prefs.js`; flag to team, unchanged), run `pnpm test` once more for the record, commit.

## Self-review
All 11 ACs map to Tasks 1-3; names (`bw`, `#bw-mode`, `bw-mode`) consistent.
