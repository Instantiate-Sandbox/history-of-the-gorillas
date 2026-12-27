# Spec – Issue 5: Green Gorilla skin option

## Goal
Add a tick box option that, when ticked, renders every Gorilla character with green skin; unticked (the default) restores the default skin. The choice persists across reloads and applies instantly.

## Status / dependency
The base app does not exist on `main` (the repo holds only a README). Per clarify Q1.1 this item is **parked until the base app is merged to main**. This spec is behaviour-level and stack-agnostic. Plan and implement must first confirm the stack, the Gorilla rendering approach and whether a settings area exists.

## Scope
- One checkbox "Green gorillas" (label may be adjusted to the app's wording).
- Location: the settings/options area if one exists, otherwise a visible control on the main screen.
- A single skin colour constant, `#4CAF50`, applied to skin regions only (not fur details, eyes or clothing).
- Persistence in `localStorage` under a single key (suggest `gorillas.greenSkin`, value `"true"`/`"false"`). Default is unticked.
- Applies to all Gorilla characters, including those already displayed, with no reload.

## Non-goals
- Other colours or a colour picker.
- Per-character choices.
- Server-side or account-level persistence.
- Changing non-skin parts of the art.

## Acceptance criteria
1. Given a first visit with no stored value, when the app loads, then the checkbox is visible and unticked and every Gorilla uses its default skin.
2. Given the checkbox is unticked, when the user ticks it, then every Gorilla currently displayed switches to the green skin (`#4CAF50`) without a reload.
3. Given the checkbox is ticked, when the user unticks it, then every Gorilla returns to its default skin without a reload.
4. Given the checkbox is ticked, when the page reloads, then the checkbox is still ticked and all Gorillas render green from first paint.
5. Given the stored value is absent, malformed or localStorage is unavailable (for example it throws), when the app loads, then it behaves as unticked and does not crash. The toggle still works for the session.
6. Given several Gorilla characters of different kinds or states are shown or later added or rendered, when green is on, then all of them are green, including ones created after the toggle was ticked.
7. Given green is on, when a Gorilla is rendered, then only skin regions change; fur details, eyes and clothing keep their original colours.
8. Given the checkbox, when used with keyboard and assistive tech, then it has an associated label, is focusable, and toggles with Space.

## UX notes
- Standard checkbox with a visible label, using the app's own brand and styling.
- No loading or error states. Failure to read or write storage is silent and falls back per AC5.
- Initial state is read synchronously before first render to avoid a flash of the wrong skin.

## Data and API changes
None server-side. One client-side localStorage key. No migrations.

## Design sketch (to be confirmed against the base app)
- A small preference module exposes `getGreenSkin()`, `setGreenSkin(bool)` and a subscription mechanism or framework state or context, with a try/catch around storage.
- Gorilla rendering reads that state and uses the skin colour from a single place. If gorillas are SVG, use a CSS variable or `fill` on skin-only elements. If canvas or sprites, use a tinted or recoloured skin layer or palette swap. If raster images, use a separate green skin asset or mask layer.
- Tests: unit tests for the preference module (AC1, 4, 5), component tests with Testing Library for the checkbox and rendering (AC2, 3, 6, 8). AC7 is covered by a snapshot or colour assertion on skin and non-skin elements, or by a manual check if the rendering is raster.

## Security and privacy
Stores a non-personal boolean locally. No network calls. No new dependencies are expected.

## Risks and open assumptions
- The base app does not exist, so the integration approach is unconfirmed. If Gorillas are raster sprites without separable skin regions, AC7 needs art changes, which would be flagged as Needs human.
- A "settings area" may not exist. In that case the control goes on the main screen.
- The exact green shade is a default and is easy to change in one constant.

## Repos and order of work
Only `Instantiate-Sandbox/history-of-the-gorillas`.
1. Wait for the base app to be merged to main, then re-confirm the stack and rendering approach.
2. Preference module with tests.
3. Gorilla skin colour wiring.
4. Checkbox UI.
5. Verification against the ACs.
