# Longshot architecture

## Pass 2 visual and interaction refinement

Keep the quiet editorial interface from `DESIGN.md`. Make the verdict read as a deliberate conclusion through a serif verdict label, a stronger ink hairline, and a prominent suggested-chip figure. Present attestation metadata in a lightly ruled, paper-toned block with a collapsed payload disclosure and one outlined Verify action. Use only existing palette tokens, typography and hairlines—no new accent colors, shadow, iconography, gradients or animation. Verify hashes a canonical key-sorted JSON payload with Web Crypto in-browser, with no network, wallet or signing behavior.

Canonical JSON recursively sorts object keys using JavaScript UTF-16 code-unit order (`<` and `>`), preserves array order, and serializes values with `JSON.stringify`. Do not use locale-sensitive comparison in a hash input.

Longshot is a read-only React + TypeScript single-page frontend served by Vite. The shared shell resolves Home (`/`), Check (`/check`), Method (`/method`), and not-built placeholders for Review (`/review`) and Replay (`/replay`). The Check implementation remains a dedicated page component. Home's paste form navigates to Check with the mint in the query string; the Check page continues to own its result state and permalink behavior.

A typed `CheckDataSource` adapter returns the bundled example when no API base is configured and calls a future backend at `API_BASE_URL` when configured. The browser receives no secret keys. `CheckResult`, `ReviewResult` and `Replay` remain the data contracts. A static typed Replay fixture feeds `CallSkyline`; the component consumes only `Replay.scatter`, has no fetch/render-time data generation, and is reusable on the future Replay route.

The visual direction is quiet editorial documentation: warm off-white, near-black text, one muted green accent, text-labeled risk statuses, fine rules, and a narrow single-column reading flow. Headlines use locally bundled Newsreader with Georgia fallback; Inter is used for other UI text; mono is reserved for mints, hashes and financial numerals. A blueprint-ruled hero frame uses rails, square handles and static desktop hatching, with rails only at mobile widths. The shell is sticky; the phone menu slides using CSS transitions. Motion otherwise is limited to a one-time skyline settle, reduced for `prefers-reduced-motion`, and the existing short state fade.

Home sections are ordered by the approved brief. Method formulas/defaults are sourced from the supplied product document. Fixture-backed numbers are visibly labeled and never represented as live. The source links are plain text. Footer attribution and the disclaimer are shared across user-facing pages. `public/manus-routes.json` mirrors all application routes.

The existing Check charts use Recharts; the skyline is a small standalone CSS/DOM component so the typed Replay fixture remains portable. Axe and Lighthouse run against a production preview with system Chromium. Build, typecheck, targeted tests, axe and mobile Lighthouse are required before the Pass 5 review handoff.
