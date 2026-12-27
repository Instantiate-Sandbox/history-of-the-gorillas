# History of the Gorillas

A static, dark-themed single page charting how the look and mood of the Gorillaz studio albums changed from 2001 to 2023. Eight cards, one per album, each with an original inline SVG illustration and a short caption on what changed since the previous record. A "Compare albums" toggle shows any two side by side.

## View locally

Open `index.html` in a browser. There is no build step and no external resource. The page works without JavaScript; `app.js` only adds the compare toggle and a scroll reveal.

## Tests

```
pnpm install
pnpm test
```

Tests use Node's built-in runner with jsdom and check the real `index.html`, `styles.css` and `app.js`.

## Artwork and IP

All illustrations are original, generic cartoon sketches drawn for this page. They are not official artwork, and they do not copy cover layouts or characters. No lyrics are used.

## Deploy

The workflow template at `docs/asdlc/work/issue-4/pages.yml.template` (copy it to `.github/workflows/pages.yml`) publishes `index.html`, `styles.css` and `app.js` to GitHub Pages on every push to `main`. In the repo settings, set Pages source to "GitHub Actions" once.
