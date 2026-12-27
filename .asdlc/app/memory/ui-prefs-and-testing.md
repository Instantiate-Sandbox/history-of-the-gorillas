# UI prefs and testing

Fact: User prefs live in `prefs.js`, loaded as a synchronous script before `app.js` (no inline scripts). It sets the skin class on the root before first paint. `prefs.get` is true only for the exact string "true", and it tolerates a throwing localStorage.
Why: This avoids a flash of the default skin and survives storage failures (AC4, AC5).
How to apply: Put any new persisted option in `prefs.js`, keep it before `app.js`, and test it with a throwing-storage stub in jsdom (see `tests/greenskin.test.js`).

# Browser-only checks

Fact: Visual checks and first-paint flash checks can't run in the worker (no browser). They were left as "Needs human" on issue 5.
Why: Unit tests under jsdom can't prove rendering.
How to apply: Cover what you can with markup and script-order tests, and list the visual checks under Needs human early.
