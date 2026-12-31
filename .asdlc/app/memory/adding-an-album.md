# Adding an album card
Touchpoints: index.html (nav link, card with inline SVG, intro count text), app.js (compare options), per-album accent CSS rule, README count, tests expecting the album count.
Why: issue #14 (2026 The Mountain) needed all of these; tests assert the count and accent contrast, so a missed spot fails `pnpm test`.
How to apply: change the test count first (TDD), then update every touchpoint; `pnpm test` is the only check (no lint/build, no browser).

# Factual captions
Why: album captions are illustrative, not factual, and the spec says so.
How to apply: keep that note in verify.md; confirm real facts with the team in clarify.
