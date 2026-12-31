# Static site: testing and verification

Fact: The site is static (index.html) with all checks in `tests/app.test.js`, run by `pnpm test`; there is no lint, build, coverage or e2e command, and no browser in the worker.
Why: Issue #13 verified 60/60 tests, but layout (desktop stagger, 320px) could only be flagged under "Needs human".
How to apply: Cover structure, a11y and contrast in tests (including computed contrast >= 4.5). List layout checks as "Needs human" in progress.md rather than blocking.

# Release

Fact: Releases are just merge to main; a Pages deploy workflow publishes it. There are no tags or release-please.
Why: Release phase for #13 only needed to confirm the Pages run succeeded.
How to apply: At release, check the Pages deploy run on main and skip tagging.
