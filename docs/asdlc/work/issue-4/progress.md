# Progress — issue 4
- Intake done: classified feature (p2), issue rewritten, REQ-4 drafted, label asdlc:clarify set.

## Resume here
Phase: clarify. Ask: which "Gorillas" band/albums, illustration source, stack/hosting.

- clarify: round 1 answered (all defaults accepted); marked READY.
- plan: plan.md written (5 tasks). No repo.yaml/CLAUDE.md in repo; tests use node:test + jsdom via pnpm.

## Resume here
Phase: implement. Start at Task 1 of plan.md.

## Needs human (at release)
- Enable GitHub Pages (source: GitHub Actions); skim captions for accuracy; visually check 360px/900px layouts (no browser in worker).

- implement: Tasks 1-5 done (32 tests pass via `pnpm test`). Pages workflow + README added. Task 5 tests were written alongside the workflow, not red-first.
- Note: compare panes use `data-album` attr so per-album `--accent` applies to cloned SVGs.

## Resume here
Phase: implement complete. Next: verify.

## Needs human
- The push was rejected: the GitHub App lacks `workflows` permission, so `.github/workflows/pages.yml` could not be pushed. It is saved as `docs/asdlc/work/issue-4/pages.yml.template`. A person should copy it to `.github/workflows/pages.yml` (or grant the permission).

- verify: tests green (see verify.md). AC 11 needs a person to install the workflow.

## Resume here
Phase: verify complete. Next: review.
- review: PR opened. Needs human: install pages workflow, visual check at 360/900px.

- release: autonomy is `pr`; not merging. A human must review and merge the PR, install the Pages workflow template, enable Pages, and check layouts at 360/900px.
- release: correction: PR #7 was already MERGED by a person. Remaining human items: install Pages workflow from pages.yml.template, enable Pages, check 360/900px layouts.
- learn: memory written (github-app-limits, testing); REQ-4 marked built.
