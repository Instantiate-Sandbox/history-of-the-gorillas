# Spec: Black and white mode (issue #9)

## Goal
Add a user-controlled black and white (greyscale) mode so the whole Gorillas page renders without colour. The setting persists across reloads, mirrors the existing green skin preference, and has a defined interaction with it.

## Scope
- New checkbox "Black and white" (`#bw-mode`) in the existing `.toolbar`, next to "Green gorillas".
- `prefs.js`: new pref key `gorillas.blackAndWhite`, applied on load as class `bw-mode` on `<html>`.
- `styles.css`: `html.bw-mode { filter: grayscale(1); }`.
- `app.js`: wire the checkbox like `#green-skin`.
- Contrast check of text and controls in greyscale; fix failures.
- Tests (node:test + jsdom), mirroring `tests/greenskin.test.js`.

## Non-goals
- High-contrast pure black/white (greyscale only).
- Defaulting from OS settings (`prefers-contrast`, `prefers-color-scheme`); off until chosen.
- Changing the green skin pref, its key, or its markup.
- Per-element or illustration-only modes.

## Acceptance criteria
1. Given the page loads with no saved pref, when it renders, then `#bw-mode` exists in `.toolbar`, is unchecked, has the label "Black and white", and `<html>` has no `bw-mode` class.
2. Given the page is loaded and init has run, when the user checks `#bw-mode`, then `<html>` gains class `bw-mode`; when unchecked, the class is removed.
3. Given `bw-mode` is on, when styles apply, then `styles.css` contains a rule `html.bw-mode` with `filter: grayscale(1)` (whole page, so text, backgrounds and SVGs are covered).
4. Given the user checks the box, when the pref is set, then localStorage `gorillas.blackAndWhite` is `'true'`; when unchecked it is `'false'`.
5. Given localStorage holds `gorillas.blackAndWhite = 'true'`, when `prefs.js` loads, then `<html>` has `bw-mode` before app init, and after init `#bw-mode` is checked.
6. Given localStorage is unavailable or throws, when loading or toggling, then no error is thrown, the mode defaults to off, and toggling still applies the class for the session.
7. Given both green skin and B&W are on, when the page renders, then both `green-gorillas` and `bw-mode` classes are present (green renders grey via the filter), both checkboxes remain enabled, and each pref keeps its own storage key and value (toggling one never changes the other).
8. Given B&W is on, when it is turned off, then the green skin pref state (class, checkbox, storage) is unchanged and colours return.
9. Given the greyscale rendering, when foreground/background pairs are converted to luminance grey, then body text and links are at least 4.5:1 and toolbar control borders/focus indicators at least 3:1 against their backgrounds (WCAG 2.2 AA); any failing pair is adjusted in CSS. Tested by computing contrast on greyscaled values of `--fg`, `--bg`, `--accent` for all 8 albums, and the toolbar control.
10. Given the checkbox, when navigated by keyboard, then it is focusable, toggles with Space, and its label is programmatically associated (wrapping `<label>`), with the same size as the green checkbox.
11. Given `GorillasPrefs` is used by other code, then the existing green skin API (`get`, `set`, `apply`, `KEY`) and `tests/greenskin.test.js` keep passing unchanged; the B&W API is added separately (e.g. `GorillasPrefs.bw = { KEY, get, set, apply }`).

## UX notes
- Toolbar shows two checkboxes in a row (`gap` between labels); wraps on narrow screens.
- States: off (default), on. No loading/error UI; storage failures are silent.
- Toolbar and compare view are inside `<html>`, so they are greyscaled too.
- Brand: the app's existing dark theme and accent colours; no new colours.

## Data and API changes
- localStorage key `gorillas.blackAndWhite` (`'true'`/`'false'`). No server, models or migrations.
- `prefs.js` exposes a B&W API on `window.GorillasPrefs`.

## Security and privacy
Client-only boolean preference in localStorage; nothing is transmitted. No new external references (existing `assets.test.js` forbids them).

## Risks and open assumptions
- `filter` on `html` creates a containing block for fixed-position descendants; the page has no known fixed elements, so verify in implement.
- Deploy: `docs/asdlc/work/issue-4/pages.yml.template` copies only `index.html styles.css app.js`, omitting `prefs.js` (already loaded by `index.html`). Any deployed copy that matches would break both prefs; flag for the team, and don't change it in this issue unless the actual workflow is in this repo and shows the same gap. (`deploy.test.js` asserts that exact `cp` line.)
- Filtering greys colours but does not change luminance contrast much; AC9 checks this numerically.
- Assumes the existing jsdom test setup cannot evaluate computed `filter`, so the CSS rule is checked by text match.

## Repos touched and order of work
Single repo: Instantiate-Sandbox/history-of-the-gorillas.
1. Tests first (AC1-8, 10, 11) in `tests/bwmode.test.js`; contrast test (AC9) in `tests/styles.test.js` or the new file.
2. `prefs.js` B&W pref.
3. `index.html` checkbox and `styles.css` rule (plus toolbar spacing and any contrast fixes).
4. `app.js` wiring.
