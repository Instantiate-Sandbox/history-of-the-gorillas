# Spec: issue #14, add 2026 album "The Mountain"

## Goal
Add a ninth album card, "The Mountain" (2026), to the static timeline site, after "Cracker Island" (2023). It follows the existing card pattern: year, title, original inline SVG illustration, one or two sentence caption on what changed. Nav, compare options, intro copy and README stay consistent. Extends REQ-4; no new REQ. Inputs: qa.md round 1 (all defaults accepted).

## Scope
- `index.html`: nav link `#album-2026`; new `<li><article class="card reveal" id="album-2026">` as last timeline item; intro text "Nine studio albums, 2001 to 2026".
- Illustration: original SVG, mountain peaks, sky, three `.gorilla-skin` gorilla faces (circle + two `#111` eye circles + mouth path, like 2001/2017), `var(--accent)` fill, `<title id="t-2026">Illustration for The Mountain</title>`, `aria-labelledby="t-2026"`, `viewBox="0 0 320 200"`, at least 6 shapes, markup unique among cards.
- Caption: neutral and non-factual. Describes only the illustration and how the look changes from the previous card. 1-2 sentences, no double quotes, matches the change-word regex (e.g. "Visuals move from the neon island to a cool, quiet mountain range under open sky, with small gorilla figures dwarfed by the peaks."). No tracks, guests, dates, labels.
- `styles.css`: `#album-2026, [data-album="album-2026"] { --accent: ... }`, a colour with contrast >= 4.5 on both `--bg` and `--panel` (greyscale-converted too, per bwmode test); distinct from the other accents. Pick and verify in implement.
- `app.js`: no change expected. Options are built from cards, so the compare list gains 2026. The default Right selection is the last card, so it becomes 2026.
- Tests: update `tests/helpers.js` ALBUMS and the count/default assertions (see criteria). README: "2001 to 2026", "Nine cards".

## Non-goals
- No release date, month, label, guests or track facts. No change to existing cards, their order, or `app.js` logic.
- No new dependencies, build step, or CSP change.

## Acceptance criteria
1. Given the page, when loaded without JS, then 9 `#timeline .card` exist in chronological order and the last is `album-2026` with year "2026" and title "The Mountain".
2. Given the header, when read, then the intro starts "Nine studio albums, 2001 to 2026".
3. Given `#year-nav`, when inspected, then it has 9 links, the last is "2026" with href `#album-2026`, and every href resolves to an element id.
4. Given the 2026 card, when inspected, then it contains exactly one SVG with a non-empty `<title>`, `role="img"`, `aria-labelledby` pointing to its title id, at least 6 shapes, and its markup differs from all other card SVGs (9 distinct).
5. Given the 2026 SVG, when inspected, then it has 3 `.gorilla-skin` circles, each followed by two `#111` eye circles, so green skin mode applies (total skins 8). No `<image>` elements exist.
6. Given the 2026 caption, when read, then it has 1-2 sentences, no double quotes, matches the change-word regex, and contains no 4-digit year or the words "track", "guest", "feat", "label".
7. Given JS init, when the compare section is built, then `#compare-a` and `#compare-b` each have 9 options, the last "2026 The Mountain"; the default Right value is `album-2026`, Left is `album-2001`. Compare view with 2026 selected shows two SVGs.
8. Given styles.css, when read, then a `--accent` rule for `#album-2026` and `[data-album="album-2026"]` exists, and all accents (now >= 9) keep contrast >= 4.5 against `--bg` and `--panel` in colour and in black-and-white mode.
9. Given the green-skin and black-and-white toggles, when enabled, then the 2026 card and its compare pane respond like the other cards (existing suites pass with updated counts).
10. Given the full suite, when `pnpm test` runs, then all tests pass, with old count assertions (8) updated to 9 and no test deleted or weakened otherwise.
11. Given README, when read, then it says "2001 to 2026" and "Nine cards".

## UX notes
Same dark theme and card layout; the new card appears last and the nav wraps as before at narrow widths. No new states (empty/error/loading). The `reveal` class and no-JS fallback work as for other cards. Accessibility WCAG 2.2 AA: the SVG has a text alternative, accent contrast verified.

## Data and API changes
None. Static markup and CSS only.

## Security and privacy impact
None. Inline SVG only, CSP unchanged (`img-src 'self' data:`), no external requests, no user data.

## Risks and open assumptions
- Real album facts are unverified, so the caption stays illustrative (Q1.1, Q1.3). If "The Mountain" has a real, known look, a person should edit the caption.
- Existing tests hard-code 8 (cards, nav, options, skins 5, svgs 8, accents >= 8), so they must change with the markup.
- Accent colour choice must pass both colour and greyscale contrast.
- Note: the working tree had the "READY" line removed from qa.md before this run; the answers are all present, so spec proceeds.

## Repos touched and order of work
Only `history-of-the-gorillas`. Order: (1) tests/helpers + count assertions to 9 (failing), (2) markup and nav and intro, (3) CSS accent, (4) README, (5) `pnpm test`.
