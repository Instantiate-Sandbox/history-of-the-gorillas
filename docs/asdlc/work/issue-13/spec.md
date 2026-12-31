# Spec: Reclassify The Fall as a Plastic Beach tour recording (issue #13)

## Goal
The timeline currently shows The Fall (2011) as a standalone album-era entry after Plastic Beach (2010). It was made on the Plastic Beach tour, so it should be presented as a sub-entry nested under Plastic Beach, with a "Tour recording" badge and explanatory text. Year, illustration and chronological order stay intact (decisions from qa.md Q1.1-Q1.4, all accepted).

## Scope
- `index.html`: move The Fall's `<li>` inside Plastic Beach's `<li>` as a nested `<ol class="sub-timeline">`; add the badge and note.
- `styles.css`: indented sub-entry and badge styling (AA contrast), responsive behaviour in the 2-column layout.
- `tests/app.test.js` (and `tests/helpers.js` if needed): update/add tests for the new classification.

## Non-goals
- No change to the other seven entries, their text or illustrations.
- No change to The Fall's illustration, `<title>`, id (`album-2011`), year or caption (the caption stays as is; the new note is added separately).
- No new REQ, no stack/build changes, no changes to `app.js` unless a test shows the compare view breaks.

## Design
Structure (inside the Plastic Beach `<li>`, after its `<article>`):
```html
<ol class="sub-timeline" aria-label="Recorded during the Plastic Beach tour">
  <li>
    <article class="card reveal tour-recording" id="album-2011">
      <header><span class="year">2011</span><h2 class="title">The Fall</h2>
        <span class="badge">Tour recording</span></header>
      <figure>...existing svg unchanged...</figure>
      <p class="caption">...existing caption...</p>
      <p class="relation">Recorded on the road during the Plastic Beach tour, not a separate album phase.</p>
    </article>
  </li>
</ol>
```
Notes:
- Keeping `.card` inside `#timeline` means `app.js` (`#timeline .card`, descendant selector) still finds all 8 cards in document order, so the compare selects and reveal behaviour keep working. The compare option label stays "2011 The Fall".
- The badge is text (not colour alone) and is part of the heading line; keep the `h2` as the title so heading structure is unchanged.

## Acceptance criteria
1. Given the page, when the DOM is parsed, then `#album-2011` is a descendant of the `<li>` containing `#album-2010` and is no longer a direct child `<li>` of `#timeline`; `#timeline > li` count is 7.
2. Given the page, when the DOM is parsed, then `#timeline .card` still yields 8 cards in order 2001, 2005, 2010, 2011, 2017, 2018, 2020, 2023 (matches `ALBUMS`).
3. Given The Fall's card, then it shows the year text "2011" and title "The Fall" unchanged.
4. Given The Fall's card, then it contains a visible badge with text "Tour recording".
5. Given The Fall's card, then it contains the text "Recorded on the road during the Plastic Beach tour, not a separate album phase."
6. Given The Fall's card, then its SVG is retained with `role="img"`, `aria-labelledby` pointing at a `<title>` with text "Illustration for The Fall".
7. Given the sub-timeline, then it is an `<ol>` with an accessible name, and the other seven cards have no `.tour-recording` class or badge.
8. Given `init` has run, when the compare section is built, then both selects contain 8 options including "2011 The Fall", and selecting `album-2011` renders a compare pane with its year, svg and caption.
9. Given styles.css, then the badge text/background colour pair has contrast >= 4.5:1 (checked with the existing `contrast` helper) and `.sub-timeline` is indented relative to its parent card.
10. Given the full suite, when `pnpm test` runs, then all existing tests pass (updated where they assumed 8 top-level `<li>`) with no regression in the existing accessibility checks.

## UX notes
- Desktop (2-col grid): the sub-entry sits indented below Plastic Beach inside the same grid cell, with a left border/connector to show it belongs to that era. Because there are now 7 top-level items, the `nth-child(even)` stagger shifts for later cards; acceptable, verify layout reads well.
- Mobile (1 col): indented with a left rule; no horizontal overflow at 320px.
- With JS disabled or reduced motion: all content still visible (the `.reveal` class is kept as on other cards).
- No loading/empty/error states (static page).

## Data and API changes
None.

## Security and privacy impact
None: static markup and CSS only, no new inputs, scripts or third-party resources.

## Risks and open assumptions
- Assumes the caption of The Fall is kept; its "tour spent on the move" wording already fits. Wording of the note may be edited later (per Q1.3).
- Changing top-level `<li>` count alters the even/odd stagger; visual only.
- Tests that count `#timeline > li` or rely on card DOM position must be checked; header badge may affect compare labels only if placed inside `.title` (it must not be).
- No browser available here: layout verified by DOM/CSS tests only; a human should glance at the rendered page.

## Repos and order of work
Single repo (home). Order: tests first (criteria 1-8), then HTML, then CSS (criterion 9), then run `pnpm test`.
