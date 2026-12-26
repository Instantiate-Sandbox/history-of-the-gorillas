## Context
- The repo contains only a README; the base app (and Gorilla characters) does not exist yet.
- The request depends on the base app being finished first.
- Stack, UI framework and how Gorillas are rendered are unknown.

## Round 1 · 2026-12-26
Q1.1 [blocking] Should this work wait until the base app is merged, or should it be built against the base app's branch/PR once it exists?
  Proposed default: Wait; park this item until the base app is merged to main.

Q1.2 [blocking] Should the tick box state persist (e.g. localStorage) across reloads?
  Proposed default: Yes, persist in localStorage; default unticked.

Q1.3 [nice-to-know] Where should the tick box live (settings/options menu, or main screen)?
  Proposed default: In the settings/options area if one exists, otherwise a visible control on the main screen.

Q1.4 [nice-to-know] Which green should the skin be?
  Proposed default: A single clearly green shade (e.g. #4CAF50), applied to skin only, not fur details/eyes/clothing.

Q1.5 [nice-to-know] Should it apply instantly to already-displayed Gorillas without a reload?
  Proposed default: Yes, instant update.

## Answers
Q1.1: Wait; park this item until the base app is merged to main. (proposed default accepted)
Q1.2: Yes, persist in localStorage; default unticked. (proposed default accepted)
Q1.3: In the settings/options area if one exists, otherwise a visible control on the main screen. (proposed default accepted)
Q1.4: A single clearly green shade (e.g. #4CAF50), applied to skin only, not fur details/eyes/clothing. (proposed default accepted)
Q1.5: Yes, instant update. (proposed default accepted)

READY
Note: implementation depends on the base app being merged to main (Q1.1); spec/plan may proceed, implement only once it exists.
