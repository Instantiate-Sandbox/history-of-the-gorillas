# Deploy and testing gotchas

Fact: `pages.yml.template` lists files explicitly and omits `prefs.js`, so new prefs code may not ship to Pages.
Why: found in issue 9; left unchanged, so the deployed app may lack prefs (green skin, B&W mode).
How to apply: when adding or touching static files, check the template's file list and add them.

Fact: no browser here; UI is verified only with jsdom, CSS-text and numeric contrast tests.
Why: greyscale rendering and keyboard behaviour were not checked visually in issue 9.
How to apply: write contrast and CSS assertions as tests; list visual checks under "Needs human".

Fact: contrast fixes (accent #ff66f3, control border #6e6e8c) apply in both colour and B&W modes.
Why: greyscale lowered contrast below WCAG 2.2 AA.
How to apply: reuse these colours; don't revert them.
