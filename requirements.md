# Longshot product requirements

## Current delivery: Review and Replay
- Continue the approved build without approval gates between steps. Review and Replay are active routes in the shared navigation.
- Review provides selectable sample calls with call-time context, delayed-entry price path, verdict, Replay inclusion status, and SmugCalls attribution in its footer.
- Replay reuses the typed `CallSkyline`, visibly labels fixture-backed sections `SAMPLE DATA`/`Sample`, displays excluded grades as “no data,” and reports missed-for-lack-of-cash counts for both traders. Do not expose a rollover control.
- Replay verdicts are Go, Wait, or Skip only, assigned after the fact with thresholds locked before outcomes; no tuning is allowed during the 24-hour test horizon. Sample values are not observed performance or a factual backtest.
- Define execution shortfall as the share of mid-price value lost on the sale, not the post-trade price move. Use an about-1% fee term explicitly labeled an assumption. Pump.fun curve tokens use virtual quote reserves; PumpSwap uses effective quote reserves.
- Skip on mint/freeze authority, blocked Token-2022 transfer hook/permanent delegate/non-transferable/frozen-default state, or transfer fee above 1%. Replay Wait on pool age under 30 minutes, buys under 55% of 15-minute volume, or fewer than 30 trades. Live-only Skip conditions: liquidity below $5,000, no sell route, or sell impact above 10%. Live-only Go-small flags: top-10 holders above 30%, 24-hour volume over 20× liquidity, or impact from 5% through 10%.
- Vercel rewrites support direct `/check`, `/method`, `/review`, and `/replay` navigation. Add routing configuration only; do not deploy. The owner will deploy from GitHub.
- Run tests, typecheck, production build, axe across all five routes, and mobile Lighthouse across all five routes. Capture desktop and 375px screenshots.
- Commit each completed step locally. Push full history to a real, authorized GitHub repository if target URL and access are available; preserve `origin` and history, never force-push.
- Intro splash is last, only if all required routes and checks work.

## Retained Check requirements
- Read-only React + TypeScript frontend; no login, wallet connect, backend service, or live swap execution in this pass.
- The example mint is clearly a placeholder; never pair fixture data with a real token. Fixture-backed sections show `SAMPLE DATA` and a small `Sample` tag. Never claim that fixture values came from chain lookup or a live Jupiter quote.
- Typed `CheckResult`, `ReviewResult`, and `Replay` contracts remain the data boundary. Fixtures are served by the data adapter; future API keys stay server-side.
- Existing Check flow: risk snapshot, sellability and impact chart, sizing, verdict card, read-only attestation fields, and explicit nonblank states. Permalink query parameters carry mint and bankroll, never secrets.
- Impact chart uses round percentage ticks, direct threshold labels, no grey area fill, a selected-size marker, x/y units, readable mobile labels, and a text summary matching plotted samples. Fixture impact is computed from pool liquidity using `R_q ≈ poolLiquidityUsd / 2` and `impact ≈ V / (R_q + V)`; retain its unit test.
- Call-source attribution belongs in the footer, not the Check section. Preserve the required verdict limitation exactly: “Doesn't detect linked-wallet clusters, dev selling, paid promotion or MEV. A Go is a pool-health read, not a safety certificate.”
- Existing method details stay collapsed by default. Loading, error, rate-limited cached/timestamp, no-route, and quote-unavailable states remain explicit where applicable.
