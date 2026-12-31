# Reclassify The Fall as a Plastic Beach tour recording: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Nest The Fall (2011) under Plastic Beach as a "Tour recording" sub-entry, keeping year, art and order.

**Architecture:** Static page. Move `#album-2011`'s `<li>` into Plastic Beach's `<li>` as `<ol class="sub-timeline">`. `app.js` uses `#timeline .card` (descendant), so compare keeps working with no JS change.

**Tech Stack:** HTML, CSS, node:test + jsdom (`pnpm test`).

**Spec:** docs/asdlc/work/issue-13/spec.md

## Global Constraints
- Do not touch the other 7 entries, The Fall's svg/`<title>`/id `album-2011`/year/caption, or `app.js` (unless a test proves it breaks).
- Badge text exactly `Tour recording`; note text exactly `Recorded on the road during the Plastic Beach tour, not a separate album phase.`; sub-list is `<ol class="sub-timeline" aria-label="Recorded during the Plastic Beach tour">`.
- Badge must NOT be inside `.title` (compare label stays "2011 The Fall"). Badge colour pair contrast >= 4.5:1 (use `contrast` from tests/helpers.js).
- Only the Fall card gets class `tour-recording`. `.reveal` kept. No horizontal overflow at 320px.

## Review Focus
- Compare label for 2011 stays "2011 The Fall" and the compare pane for `album-2011` shows its caption (not the relation note): tested in Task 1.
- Other cards have no badge/`.tour-recording`: tested in Task 1.
- Existing tests that count `li` or cards (structure/assets/styles) still pass: Task 3 runs the full suite.
- Layout after top-level count drops to 7 (stagger shift, 320px overflow): not testable without a browser; flagged in progress.md Needs human (visual glance).

---

### Task 1: Tests for the new classification (red)

**Files:**
- Modify: `tests/app.test.js` (append tests; import `ALBUMS`, `loadDom`, `contrast`, `read` from `./helpers` as already used there)

**Interfaces:** Produces failing tests for spec criteria 1-8.

- [ ] **Step 1: Add tests** (names → assertions)
  - `The Fall is nested under Plastic Beach`: `#album-2011.closest('li')` is inside `#album-2010.closest('li')` (`li2010.contains(li2011)` and `li2011 !== li2010`); `#timeline > li` length 7; `#album-2011.closest('ol.sub-timeline')` exists with `aria-label` "Recorded during the Plastic Beach tour" and its parent is the 2010 `<li>`.
  - `card order unchanged`: ids from `#timeline .card` equal `ALBUMS.map(a => a.id)`.
  - `The Fall keeps year, title, svg`: `.year` text "2011", `.title` text "The Fall", svg `role=img`, `aria-labelledby` resolves to title text "Illustration for The Fall".
  - `The Fall shows badge and note`: `.badge` text "Tour recording" and not inside `.title`; `.relation` text equals the note string.
  - `only The Fall is a tour recording`: `.tour-recording` count 1 and `.badge` count 1 document-wide.
  - `compare includes 2011 The Fall`: after `init`, both selects have 8 options, one labelled "2011 The Fall"; set `#compare-a` to `album-2011`, toggle on, pane contains "2011", an svg, and the Fall's `.caption` text.
  - `badge contrast and indentation`: parse `read('styles.css')`; find `.badge` colour and background hex declarations and assert `contrast(color, bg) >= 4.5`; assert a `.sub-timeline` rule with `margin-left` or `padding-left` exists.
- [ ] **Step 2: Run** `pnpm test` → the new tests FAIL (nesting/badge/css); old ones pass.
- [ ] **Step 3: Commit** `git commit -am "test: tour-recording classification for The Fall"` (then push).

### Task 2: Markup and styles (green)

**Files:**
- Modify: `index.html` (lines ~52-66), `styles.css`

- [ ] **Step 1: index.html**: remove the standalone `<li>` of `#album-2011`; re-insert it after the `</article>` of `#album-2010` inside that `<li>`, wrapped as `<ol class="sub-timeline" aria-label="...">` per the spec Design block. Add `class="card reveal tour-recording"`, `<span class="badge">Tour recording</span>` in the header after `<h2>`, and `<p class="relation">` note after the caption. Keep svg/caption verbatim.
- [ ] **Step 2: styles.css**: add `.sub-timeline { list-style: none; margin: 1rem 0 0 1.5rem; padding: 0 0 0 1rem; border-left: 3px solid var(--accent); }` (the accent var is the 2010 colour from the parent li's article, so set `border-left-color: #f0b35a`, the Fall's accent, explicitly if inherited var is not the Fall's); `.badge { background: #f0b35a; color: #1a1205; padding: .15rem .6rem; border-radius: 999px; font-size: .8rem; font-weight: 700; }`; `.relation { margin: .5rem 0 0; color: var(--muted); font-style: italic; }`. Ensure `.sub-timeline` has `min-width: 0` so nothing overflows at 320px.
- [ ] **Step 3: Run** `pnpm test` → all pass, including Task 1 tests.
- [ ] **Step 4: Commit** `feat: nest The Fall under Plastic Beach as a tour recording` (then push).

### Task 3: Full verification and handoff

- [ ] **Step 1:** Run `pnpm test`; confirm 0 failures (existing a11y/structure/asset tests untouched or adjusted only where they assumed 8 top-level `<li>`).
- [ ] **Step 2:** Update `progress.md`: done items, and under "Needs human": a person should glance at the rendered page (no browser here) for desktop stagger and 320px layout.
- [ ] **Step 3: Commit** `docs: progress for issue 13` and push.
