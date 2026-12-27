# Verify – issue 5
`pnpm test`: 41 pass, 0 fail (re-run fresh in verify phase, exit 0). Other commands in repo.yaml are null.

| AC | Test (tests/greenskin.test.js) |
|---|---|
| AC1 default off | first visit: off |
| AC2 tick persists | click ticks, persists |
| AC3 untick | click ticks, persists; untick removes |
| AC4 restore / first paint | stored true (class set by sync prefs.js); script-order test |
| AC5 storage failures | prefs.get exact "true"; throwing storage |
| AC6 compare | compare panes carry skin class |
| AC7 only skin | markup test (5 circles, eyes untouched) |
| AC8 accessible | labelled native input |

Needs human: visual check of AC7 and no first-paint flash need a real browser.
