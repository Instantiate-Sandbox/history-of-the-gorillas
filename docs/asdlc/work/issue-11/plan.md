# GitHub Pages Publishing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline). Steps use checkbox syntax.

**Goal:** Publish the static site via a real `.github/workflows/pages.yml` (Actions Pages deploy + `gh-pages` branch push), gated on tests.

**Architecture:** One workflow, two jobs: `test` (pnpm install + test) and `deploy` (`needs: test`) which stages `_site/`, uploads/deploys the Pages artifact, then force-pushes `_site/` as an orphan commit to `gh-pages`. Tests are static string/regex checks on the YAML plus an HTML reference check, using `tests/helpers.js` `read`.

**Tech Stack:** GitHub Actions, node:test, jsdom (existing), pnpm.

**Spec:** docs/asdlc/work/issue-11/spec.md

## Global Constraints
- Staged files exactly: `index.html app.js prefs.js styles.css` plus `_site/.nojekyll`.
- Triggers: `push` to `main`, `workflow_dispatch`. Environment `github-pages`. Actions pinned to major versions (checkout@v4, configure-pages@v5, upload-pages-artifact@v3, deploy-pages@v4).
- Never push to `main` from the workflow; `gh-pages` only, force, orphan.
- No site behaviour change, no build step.
- Pages URL: https://instantiate-sandbox.github.io/history-of-the-gorillas/

## Review Focus
- Asset reference in `index.html` starting with `/` or `http` breaks the subpath: test asserts all relative (Task 1).
- A file added to `index.html` later but not staged (as prefs.js was): test asserts every local ref is in the staged list (Task 1).
- Deploy job running when tests fail: test asserts `needs: test` (Task 1).
- Extra files (tests, node_modules, docs) leaking into `_site`: test asserts exact `cp` line (Task 1).
- Workflow step pushing to `main`: test asserts push target is `gh-pages` only (Task 1).

---

### Task 1: Tests and workflow (ACs 1–7, 9)

**Files:**
- Modify: `tests/deploy.test.js` (rewrite; read `.github/workflows/pages.yml`)
- Create: `.github/workflows/pages.yml`
- Delete: `docs/asdlc/work/issue-4/pages.yml.template`

**Interfaces:**
- Consumes: `read(path)` from `tests/helpers.js`.
- Produces: workflow file other docs (README) describe.

- [ ] **Step 1: Rewrite `tests/deploy.test.js`** with `wf = () => read('.github/workflows/pages.yml')` and these tests (assertions as regex on the text):
  - `triggers on main push and manual dispatch`: `/push:\s*\n\s*branches:\s*\[main\]/`, `/workflow_dispatch/`.
  - `grants pages, id-token and contents write`: `/pages: write/`, `/id-token: write/`, `/contents: write/`; test job has `/contents: read/`.
  - `test job runs install and tests`: `/pnpm install --frozen-lockfile/`, `/pnpm test/`; `deploy` job contains `/needs: test/`.
  - `stages exactly the site files`: `/cp index\.html app\.js prefs\.js styles\.css _site\//`, `/touch _site\/\.nojekyll/`; doesn't match `/cp .*(tests|node_modules|docs|package)/`.
  - `index.html local refs are relative and staged`: use regex over `index.html` for `<script src>`, `<link href>`, `<img src>`; each non-`#` ref must not start with `/` or `http`, and must be in `['index.html','app.js','prefs.js','styles.css']`.
  - `uses Pages artifact and deploy actions in github-pages env`: `/actions\/upload-pages-artifact@v3/`, `/path: _site/`, `/actions\/deploy-pages@v4/`, `/name: github-pages/`.
  - `branch publish pushes only gh-pages`: `/git checkout --orphan gh-pages/` (or equivalent), `/git push --force .*gh-pages/`; doesn't match `/push .*\bmain\b/` in run lines.
  - `has concurrency group`: `/concurrency:\s*\n\s*group: pages/`.
- [ ] **Step 2: Run** `pnpm test` → deploy tests FAIL (file missing).
- [ ] **Step 3: Create `.github/workflows/pages.yml`**: based on the issue-4 template, with `permissions: contents: read` at top; job `test` (checkout, `pnpm/action-setup@v4`, `actions/setup-node@v4` with node 22 and `cache: pnpm`, `pnpm install --frozen-lockfile`, `pnpm test`); job `deploy` (`needs: test`, job-level permissions `contents: write`, `pages: write`, `id-token: write`, environment `github-pages` with url output). Deploy steps: checkout, configure-pages, stage (`mkdir _site`, `cp index.html app.js prefs.js styles.css _site/`, `touch _site/.nojekyll`), upload-pages-artifact (`path: _site`), deploy-pages (id `deployment`), then publish branch: `cd _site && git init -q -b gh-pages` ... hold on, use `git checkout --orphan gh-pages` semantics: init in `_site`, set bot user, `git add -A`, commit, `git push --force "https://x-access-token:${{ secrets.GITHUB_TOKEN }}@github.com/${{ github.repository }}.git" gh-pages`. Concurrency `group: pages`, `cancel-in-progress: false`. Adjust the orphan test regex to whatever the implementation uses (`git init -b gh-pages` is orphan by nature; test then matches `/git init .*gh-pages/`).
- [ ] **Step 4: `git rm docs/asdlc/work/issue-4/pages.yml.template`**; confirm `grep -rn issue-4 tests` is empty (AC9).
- [ ] **Step 5: Run** `pnpm test` → all PASS. Also YAML sanity: `node -e` is unavailable for YAML, so `python3 -c "import yaml,sys;yaml.safe_load(open('.github/workflows/pages.yml'))"` via `uv run --with pyyaml`.
- [ ] **Step 6: Commit** `feat: real GitHub Pages workflow with gh-pages publish`; checkpoint and push.

### Task 2: README Deploy section (AC 8)

**Files:**
- Modify: `README.md:22-24` (Deploy section)
- Modify: `tests/deploy.test.js` (add test first)

- [ ] **Step 1: Add test** `README documents Pages`: matches the URL `https://instantiate-sandbox.github.io/history-of-the-gorillas/`, `/Settings → Pages/` with `GitHub Actions`, `/gh-pages/`, `/custom domain/i`. Run → FAIL.
- [ ] **Step 2: Rewrite the Deploy section**: URL; workflow `.github/workflows/pages.yml` runs tests then publishes on push to `main`; one-time setting Settings → Pages → Source: GitHub Actions (first deploy fails until set); same files mirrored to `gh-pages` branch; custom domain `history-of-the-gorillas.instantiate.app` as a future DNS step. Remove the old template reference.
- [ ] **Step 3: Run** `pnpm test` → PASS.
- [ ] **Step 4: Commit** `docs: describe Pages deploy`; checkpoint and push.

## Self-review
Spec ACs 1–7,9 → Task 1; AC 8 → Task 2. Security (least-privilege per job) covered in Task 1 step 3.
