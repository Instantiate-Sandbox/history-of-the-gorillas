## Context
- Repo is a static site: index.html, app.js, prefs.js, styles.css (no build step).
- All asset links in index.html are already relative (no leading slash), so the /history-of-the-gorillas/ subpath works.
- No .github/workflows exists yet; `pnpm test` runs `node --test tests/`.
- No REQ file (chore).

## Round 1 · 2026-12-31
Q1.1 [nice-to-know] Publish via a `gh-pages` branch or the Actions Pages deployment?
  Proposed default: Actions Pages deployment (upload-pages-artifact + deploy-pages). The issue allows either, and it needs no extra branch. The issue asks for a "published branch", so the workflow will ALSO force-push the site files to `gh-pages`, which gives that branch.
Q1.2 [nice-to-know] Set up the custom domain history-of-the-gorillas.instantiate.app (CNAME)?
  Proposed default: No. Serve at https://instantiate-sandbox.github.io/history-of-the-gorillas/ and mention the domain in the README as a future step, because DNS is outside this repo.
Q1.3 [nice-to-know] Should the workflow run tests before publishing?
  Proposed default: Yes. Run `pnpm test` first and publish only if it passes.
Q1.4 [nice-to-know] Which files are published?
  Proposed default: Only index.html, app.js, prefs.js, styles.css and a `.nojekyll` file, copied to a `_site/` dir.

All questions have safe defaults and none blocks work; proceeding with the defaults.
Note: the one-time repo setting (Settings → Pages → Source: GitHub Actions) may need a person with admin rights; the README will document it.

READY
