# Issue 13 progress
Type: feature · Repo: home (static site) · Extends REQ-4

## Done
- intake: issue rewritten, labels updated (asdlc:clarify)

## Resume here
Phase: clarify. Ask how The Fall should be presented (nested under Plastic Beach / badge / tour track) and whether to keep the 2011 label. Relevant code: index.html (entries for 2010/2011), tests/app.test.js.

Clarify round 1 written to qa.md; awaiting answers.
- clarify: round 1 answered (all defaults); marked READY
- plan: plan.md written (3 tasks)
- implement: tasks 1-3 done (tests, markup, styles); `pnpm test` all green

## Needs human
- Glance at the rendered page (no browser here): desktop stagger with 7 top-level items, and 320px layout of the nested Fall entry.
- verify: `pnpm test` 60/60 green; verify.md written. Visual check still under Needs human.
- review: feedback.md ("Just push it") acted on: reviewed diff, 60/60 tests green, PR opened. Visual check still under Needs human.
- release: PR #15 merged; no release-please/tags (static site). Pages deploy run 52905539251 succeeded on main. Tests 60/60 at verify; coverage min 0 (no coverage cmd). Visual check of live page still recommended.
- learn: memory written (static-site-testing.md); REQ-4 marked built
