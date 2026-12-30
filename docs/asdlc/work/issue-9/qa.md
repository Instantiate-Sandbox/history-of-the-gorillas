## Context
- The app is a static page (index.html, app.js, prefs.js, styles.css) with inline SVG album illustrations, not a canvas game.
- The green skin pref is stored in localStorage key `gorillas.greenSkin` and applied as class `green-gorillas` on `<html>` by prefs.js.
- The only control today is a checkbox in `.toolbar` ("Green gorillas"), wired in app.js.
- The green skin only recolours `.gorilla-skin` fills; illustrations also use hard-coded colours and `--accent`.

## Round 1 · 2026-12-30
Q1.1 [blocking] What should "black and white" cover: the whole page (text, backgrounds, images) or only the illustrations?
  Proposed default: Whole page, via a CSS `filter: grayscale(1)` on `html.bw-mode`, so nothing is missed.
Q1.2 [blocking] How should it interact with the green skin option?
  Proposed default: B&W wins visually (green renders grey), but both prefs keep their own saved state and the green checkbox stays usable.
Q1.3 [blocking] Where should the toggle go?
  Proposed default: A second checkbox "Black and white" in the existing toolbar, next to "Green gorillas".
Q1.4 [blocking] How should it persist?
  Proposed default: New localStorage key `gorillas.blackAndWhite` in prefs.js, applied on load like the green skin pref.
Q1.5 [nice-to-know] Should it default to the OS setting (e.g. `prefers-contrast` / `prefers-color-scheme`) when the user has never chosen?
  Proposed default: No. It is off until the user turns it on.
Q1.6 [nice-to-know] Is plain greyscale enough, or should it be high-contrast pure black and white?
  Proposed default: Greyscale; check text and controls still meet WCAG 2.2 AA contrast (4.5:1 text, 3:1 UI) and fix any that fail.
Q1.7 [nice-to-know] Which tests are expected?
  Proposed default: Unit tests with the existing test setup (jsdom) for toggle, persistence, class application and the CSS rule, mirroring the green skin tests.

## Answers
Q1.1: Whole page, via a CSS `filter: grayscale(1)` on `html.bw-mode`, so nothing is missed. (proposed default accepted)
Q1.2: B&W wins visually (green renders grey), but both prefs keep their own saved state and the green checkbox stays usable. (proposed default accepted)
Q1.3: A second checkbox "Black and white" in the existing toolbar, next to "Green gorillas". (proposed default accepted)
Q1.4: New localStorage key `gorillas.blackAndWhite` in prefs.js, applied on load like the green skin pref. (proposed default accepted)
Q1.5: No. It is off until the user turns it on. (proposed default accepted)
Q1.6: Greyscale; check text and controls still meet WCAG 2.2 AA contrast (4.5:1 text, 3:1 UI) and fix any that fail. (proposed default accepted)
Q1.7: Unit tests with the existing test setup (jsdom) for toggle, persistence, class application and the CSS rule, mirroring the green skin tests. (proposed default accepted)

READY
