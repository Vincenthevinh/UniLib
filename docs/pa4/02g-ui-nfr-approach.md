# PA4 — UI Non-Functional Requirements Verification Approach

**Scope:** A1-W2 shared UI states and Reader shell  
**Requirements:** NFR-02, NFR-06, NFR-07 (frozen requirements in `docs/pa2/06-non-functional-requirements.md`)  
**Status:** Verification approach documented; manual Lighthouse and browser-matrix results are pending.

## 1. Purpose and boundary

This section defines repeatable checks for initial-load performance, accessibility, responsive usability, and browser compatibility. The thresholds below are acceptance criteria, not results. A UI implementation, passing unit tests, or a single Lighthouse report does not by itself prove an NFR.

The A1-W2 changes add shared skeleton and feedback patterns, delayed loading, and the Reader shell. They do not change backend behavior or the frozen API contract. NFR-08 outage recovery is related to the retryable error UI, but its database-restoration requirement is outside this UI verification.

## 2. Acceptance criteria

| Requirement | Acceptance criteria |
| --- | --- |
| **NFR-02 — Initial page performance** | On the production build and under the agreed standard-broadband and 4G profiles, initial application LCP is **<= 2.5 seconds at P90**. Do not substitute a Lighthouse performance score for LCP or treat one run as a P90 result. |
| **NFR-06 — Accessibility** | Lighthouse Accessibility score is **>= 85** for each audited available screen; normal-text contrast is **>= 4.5:1**; all form controls and actions are operable by keyboard, with visible focus and no keyboard trap. |
| **NFR-07 — Browser compatibility** | Reader workflows work without broken controls, cropped content, overlap, or unintended horizontal page overflow on **Chrome 120+, Firefox 120+, and Edge 120+** at the viewports in §3.3. The frozen NFR also names **Safari 17+**; Safari remains an additional required check where available. |

### Usability criteria

- A transient request finishing before 200 ms does not display a skeleton; a displayed skeleton remains for at least 300 ms.
- Loading, empty, and error states have clear accessible names; the error state offers a keyboard-operable **Thử lại** action when a retry handler is supplied.
- Focus order follows the visible Reader header navigation, page content, and footer; focus remains visible.
- Content remains readable at the tested viewport sizes and does not rely on motion to communicate loading. With `prefers-reduced-motion: reduce`, skeleton shimmer is disabled.

### Compatibility criteria

- Use the same Reader route and fixture/data state in every browser and viewport.
- No uncaught runtime error or failed UI action is acceptable during the smoke flow.
- Compare layout and behavior, not pixel identity between browser engines.
- Keep the API/backend and dataset fixed during a browser comparison; record any unavailable dependency as a limitation rather than attributing it to the browser.

## 3. Measurement method

### 3.1 NFR-02 — Lighthouse LCP P90

1. Build and serve the production client (`npm --prefix src/client run build`, then `npm --prefix src/client run preview`); do not use Vite development mode for the performance result.
2. Record commit, Node/npm and browser versions, device profile, viewport, route, backend/data state, cache state, Lighthouse version, and the exact broadband/4G network settings agreed by the team.
3. Use a fresh cold load per sample with cache disabled. Collect at least 10 independent LCP samples per network profile and route. Sort the LCP values and calculate the 90th percentile; retain the raw report or trace for every sample.
4. Pass only if the resulting P90 is <= 2,500 ms for each agreed profile. If the agreed profile is not available or the sample count is insufficient, report **Not measured**, not PASS.

### 3.2 NFR-06 — Accessibility and keyboard

1. Run Lighthouse Accessibility against each in-scope, available screen (`SCR-01`, `SCR-05`, `SCR-06`, `SCR-11`) using the production build; record the score and report for each route.
2. Inspect normal text and interactive/error/empty states against their rendered backgrounds. Verify normal-text contrast >= 4.5:1; record the foreground/background pair and tool used.
3. Without a mouse, use `Tab` and `Shift+Tab` to traverse controls in both directions. Use `Enter`/`Space` for links and buttons and `Escape` for dismissible dialogs where present. Confirm visible focus, labels, validation/error feedback, and no keyboard trap.
4. Record screen, browser, viewport, exact result, evidence path, and reviewer. Any unavailable screen is marked Not Tested.

### 3.3 NFR-07 — Responsive/browser matrix

For each browser, run the same login, catalog search, book detail, and reservation smoke flow with the same seeded test account. Inspect navigation, cards/tables, feedback states, dialogs, and action controls.

| Viewport width | Use |
| ---: | --- |
| 1024 px | Narrow desktop / laptop boundary |
| 1440 px | Common desktop |
| 1920 px | Wide desktop |

The frozen NFR-07 verification plan also names 1366 px; include it in the final PA4/PA5 matrix if that baseline is being evaluated. Record browser name/version, actual viewport, route and data state, overflow/cropping/overlap observations, smoke-flow outcome, screenshot path, and reviewer. Do not infer cross-browser compatibility from the integrated browser alone.

## 4. Current implementation evidence and actual results

This table records only checks performed for A1-W2. “Pending” is not a pass.

| Check | Acceptance criterion | Actual result |
| --- | --- | --- |
| Client component and hook tests | Focused state behavior and existing client tests pass | See the exact final command and result in [`src/W2/A1-W2.md`](../../src/W2/A1-W2.md). |
| Lint and production build | No new lint errors; production bundle builds | See the exact final command and result in [`src/W2/A1-W2.md`](../../src/W2/A1-W2.md). |
| `/dev/states` | Route displays all five skeletons, empty state, and retryable error state in development | Browser smoke check: **PASS** after the recorded final verification. This is a local development route check, not Lighthouse or browser-matrix evidence. |
| NFR-02 LCP P90 | <= 2.5 seconds at P90 on agreed standard-broadband and 4G profiles | **Not measured** for A1-W2. |
| NFR-06 Lighthouse/contrast/keyboard | Score >= 85, contrast >= 4.5:1, keyboard access to all controls | **Not measured** as a full screen audit. Component semantics and reduced-motion styling are implemented, but they do not prove the NFR threshold. |
| NFR-07 browser matrix | Chrome 120+, Firefox 120+, Edge 120+ at §3 widths; Safari 17+ per frozen NFR where available | **Pending manual verification.** The local integrated-browser viewport check is not a cross-browser result. |

## 5. Manual verification when a browser tool is unavailable

1. Start the frontend and backend, sign in with a synthetic Reader account, and open `/reader/catalog`.
2. Open Chrome/Edge DevTools → **Network**, select **Slow 3G**, check **Disable cache**, and reload. Confirm the catalog skeleton appears only after the 200 ms delay, remains visible for at least 300 ms after the request completes, and is replaced by data or an error.
3. Use DevTools Network to inspect a successful fast request and verify no skeleton flash. For deterministic timing, use the hook fake-timer tests rather than trying to estimate milliseconds from a manual click.
4. Force a failed request (for example, stop the local API) and verify the error message and retry action; restore the API and use **Thử lại**.
5. To measure NFR-02, switch from Vite dev mode to the production preview and perform the repeated cold-load Lighthouse procedure in §3.1. Slow 3G behavior alone does not establish NFR-02.
6. Restore network throttling and cache settings after the check.

## 6. Design reference limitation

No Figma URL, access token, or inspectable Figma file was present in the repository/context for this task, so the live Figma design could not be checked. The Reader shell was aligned to the available static screen references [`SCR-05.png`](../../docs/design/screens/SCR-05.png) and [`SCR-11.png`](../../docs/design/screens/SCR-11.png); this is not a Figma sign-off or pixel-accurate comparison.
