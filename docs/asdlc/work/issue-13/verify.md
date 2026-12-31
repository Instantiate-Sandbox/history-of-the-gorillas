# Verify: issue 13

| Check | Command | Result |
|---|---|---|
| install | `pnpm install --frozen-lockfile` | ok |
| test | `pnpm test` | 60 pass, 0 fail |
| lint/typecheck/coverage/e2e/build | n/a (null in repo.yaml) | skipped |

## Acceptance criteria 1-10
Covered by tests in `tests/app.test.js` (nesting, 8 cards in order, year/title, badge, note, SVG a11y, sub-timeline ol + name, compare 8 options, badge contrast >= 4.5 and indent, full suite green).

## Not verified (needs human)
Visual layout (desktop stagger with 7 top-level items; 320px nested entry): no browser here.
