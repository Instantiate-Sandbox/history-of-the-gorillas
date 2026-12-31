# Spec: issue 11 · Publish the site to GitHub Pages (chore)

## Goal
Make the public repo host itself on GitHub Pages with no manual steps beyond one repo setting. A real workflow at `.github/workflows/pages.yml` tests, stages only the site files, deploys via the Actions Pages deployment, and also force-pushes the same files to a `gh-pages` branch. The site is then served at https://instantiate-sandbox.github.io/history-of-the-gorillas/.

## Scope
- Add `.github/workflows/pages.yml` (replaces the unused template from issue 4, which also forgot `prefs.js`, so a deploy from it would break the page).
- Remove `docs/asdlc/work/issue-4/pages.yml.template`; repoint `tests/deploy.test.js` at the real workflow.
- Stage `index.html`, `app.js`, `prefs.js`, `styles.css` and `.nojekyll` into `_site/`.
- Update the README "Deploy" section.

## Non-goals
- Custom domain / CNAME (history-of-the-gorillas.instantiate.app): DNS is outside this repo; README mentions it as a future step only.
- Any build step, bundler or change to the site's behaviour.
- Changing repo settings by API (needs admin; documented instead).

## Decisions (from qa.md defaults)
- Actions Pages deploy is the primary path; `gh-pages` branch is also published for the "published branch" requirement.
- Tests run first; publish only on pass.

## Acceptance criteria
1. Given `.github/workflows/pages.yml`, when parsed, then it triggers on `push` to `main` and `workflow_dispatch`, with `pages: write`, `id-token: write` and `contents: write` (needed for the branch push).
2. Given the workflow, when read, then a test job runs `pnpm install --frozen-lockfile` and `pnpm test`, and the deploy job `needs` it, so failing tests block publishing.
3. Given the staging step, when read, then it copies exactly `index.html app.js prefs.js styles.css` into `_site/` and creates `_site/.nojekyll`; no tests, node_modules, docs or package files are staged.
4. Given every `<script src>`, `<link href>` and `<img src>` in `index.html`, when checked, then each local reference is relative (no leading `/`, no `http`) and its target is among the staged files. This keeps `/history-of-the-gorillas/` working.
5. Given the deploy job, when read, then it uploads `_site` with `upload-pages-artifact` and deploys with `deploy-pages` in the `github-pages` environment.
6. Given the branch-publish step, when read, then it pushes only the contents of `_site/` to branch `gh-pages` (orphan commit, force push) using `GITHUB_TOKEN`, never touching `main`.
7. Given the workflow, when read, then a `concurrency` group prevents overlapping deploys.
8. Given README.md, when read, then it states the Pages URL, the one-time setting (Settings → Pages → Source: GitHub Actions), the `gh-pages` branch, and the custom domain as a future step.
9. Given the repo, when `pnpm test` runs, then all tests pass, and no file under `docs/asdlc/work/issue-4/` is referenced by tests.

## UX notes
No UI change. After deploy the page loads with styles, prefs and script at the subpath. Failure state: if the Pages source is not set, the deploy job fails with a clear error; README explains the fix.

## Data / API changes
None.

## Security and privacy
Workflow permissions are least-privilege per job (test: `contents: read`; deploy: `pages`, `id-token`, `contents: write` only where the branch push happens). Actions are pinned to major versions. Only static public files are published; no secrets involved. The site makes no external requests.

## Risks and assumptions
- Pages source must be set to "GitHub Actions" by an admin; the first deploy fails until then (recorded under Needs human at release).
- Force-pushing `gh-pages` is safe because the branch is generated only.
- If Pages source is set to the `gh-pages` branch instead, the branch still serves the same files (with `.nojekyll`).
- The workflow cannot be run in this worker; tests are static checks of the YAML plus the HTML references.

## Repos and order of work
Home repo only: (1) tests for ACs 1–9, (2) workflow, (3) remove template, (4) README.
