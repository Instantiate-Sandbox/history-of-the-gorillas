# Green Gorilla skin option: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (strategy: inline). Steps use checkbox syntax.

**Goal:** A "Green gorillas" checkbox that recolours every Gorilla's skin to `#4CAF50`, persisted in `localStorage`, applied instantly and from first paint.

**Spec:** `docs/asdlc/work/issue-5/spec.md` (written stack-agnostic; this plan fixes the stack to the base app now on main).

## Stack findings (base app, merged from issue 4)
- Static, no-build site: `index.html`, `styles.css`, `app.js`, tests in `tests/*.test.js` run with `pnpm test` (`node --test tests/`, jsdom). CSP is `default-src 'self'`, so no inline scripts; use external files.
- "Gorillas" are the SVG face circles (a body circle followed by `r="4" fill="#111"` eyes): 5 total: three in `album-2001` (fills `#8a8590`, `#9a8f98`, `#847f8c`), one in `album-2005` (`#2e5a46`), one in `album-2017` (`#ffd1f0`). Eyes, mouth and backgrounds are separate elements, so AC7 is met by recolouring only these circles.
- The compare view clones the card SVG (`app.js`), so a class on the circles carries over automatically.
- No settings area exists: the control goes in a new toolbar row under the header.

## Design
- Mark the 5 skin circles with `class="gorilla-skin"` in `index.html`.
- `styles.css`: `:root { --green-skin: #4CAF50 }` and `html.green-gorillas .gorilla-skin { fill: var(--green-skin) }` (CSS beats the `fill` attribute).
- New `prefs.js`, loaded in `<head>` WITHOUT `defer` (small, synchronous), exposes `window.GorillasPrefs = { KEY: 'gorillas.greenSkin', get(), set(bool), apply(doc) }`. `get` is wrapped in try/catch and returns false unless the stored value is exactly `"true"`. `set` swallows storage errors. It sets `html.green-gorillas` immediately on load, which gives AC4 first paint with no flash.
- `app.js` `init` finds `#green-skin`, sets `checked` from `GorillasPrefs.get()`, and on `change` calls `set` and toggles the root class (the in-session state still works if storage fails: AC5).

## Review Focus
- Storage throwing on read and on write must not crash and the toggle must still work.
- `prefs.js` must not be `defer`red and no inline script may be added (CSP).
- Compare view panes must be green when the toggle is on, including panes rendered after ticking.
- Only skin circles change: eyes `#111`, mouths and backgrounds keep their colours.
- Existing tests (8 cards, assets, styles contrast, deploy) must stay green.

---

### Task 1: Mark skin regions and add CSS
**Files:** modify `index.html`, `styles.css`; create `tests/greenskin.test.js`
- [ ] Write failing test in `tests/greenskin.test.js`: exactly 5 `.gorilla-skin` elements, all `circle`, each directly followed by eye circles `fill="#111"`; css text contains `--green-skin: #4CAF50` and the rule `html.green-gorillas .gorilla-skin` (AC7).
- [ ] Add `class="gorilla-skin"` to the 5 circles; add the CSS.
- [ ] `pnpm test` passes. Commit `feat: mark gorilla skin regions`.

### Task 2: Preference module `prefs.js`
**Files:** create `prefs.js`; modify `index.html` (`<script src="prefs.js"></script>` in head before the `app.js` tag); extend `tests/greenskin.test.js`
- [ ] Failing tests (jsdom, eval `prefs.js` with a stubbed `localStorage` on the window): no value gives false (AC1); `"true"` gives true and sets `html.green-gorillas` on load (AC4); `"banana"` or `""` gives false (AC5); a storage whose `getItem` throws gives false with no throw; `set(true)` writes `"true"`, adds the class, and a throwing `setItem` still updates the class and does not throw; `set(false)` removes the class (AC3).
- [ ] Also assert in `index.html` that the `prefs.js` script tag has no `defer`/`async`, comes before the stylesheet-independent body, and that no inline scripts exist.
- [ ] Implement. Commit `feat: green skin preference module`.

### Task 3: Checkbox UI and wiring
**Files:** modify `index.html` (toolbar `<div class="toolbar"><label><input type="checkbox" id="green-skin"> Green gorillas</label></div>` between nav and compare), `styles.css` (toolbar layout, min tap target 2.25rem, visible focus using existing `:focus-visible`), `app.js`; extend tests
- [ ] Failing tests using the existing `setup()` pattern in `tests/app.test.js`: unticked and class absent on first visit (AC1); click ticks, class on root, storage `"true"` (AC2); untick removes (AC3); preset `"true"` gives a ticked box after init (AC4); throwing storage does not break init and the toggle works (AC5); with compare active, a cloned pane's `.gorilla-skin` elements exist and root class is on (AC6); label is associated (`input.labels[0].textContent` contains "Green gorillas") and the input is a focusable native checkbox (AC8).
- [ ] Implement in `app.js` guarded for a missing `GorillasPrefs` (don't throw if `prefs.js` failed to load).
- [ ] Contrast check: label text colour already uses `--fg` on `--bg`; existing `tests/styles.test.js` stays green. Commit `feat: green gorillas checkbox`.

### Task 4: Harness commands and verification
**Files:** modify `.asdlc/repo.yaml`, `CLAUDE.md` (commands section), `docs/asdlc/work/issue-5/verify.md`
- [ ] Set `install: pnpm install --frozen-lockfile` and `test: pnpm test` in `repo.yaml` (leave the rest null, no linter exists). Note: if issue 4's follow-up already did this, skip it.
- [ ] Run `pnpm test` and map each AC1 to AC8 to a test in `verify.md`. AC7 visual check and real-browser first-paint (no flash) cannot be run here (no browser): list under Needs human as a manual check.
- [ ] Commit `docs: verify issue 5`.

## Risks
- A stub storage in jsdom must be injected via `Object.defineProperty(window, 'localStorage', ...)`. If that proves awkward, make `prefs.js` take the storage from `window.localStorage` lazily on each call, not at load.
- `index.html` is edited by hand in 5 places (a long single-line SVG). Use targeted replacements and rely on the Task 1 test to catch misses.
