# Testing
Repo has no `.asdlc/repo.yaml` or CLAUDE.md. Tests run with `pnpm test` (node:test + jsdom). There is no browser, so layout checks (360px/900px) need a person.
Why: Verify had to guess the command; visual ACs were unverifiable.
How to apply: Use `pnpm test` for verify. Write test-first. Mark visual ACs as human checks in the spec.
