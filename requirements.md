# Longshot product requirements

## Current pass: Pass 2 — verdict and attestation
- Refine the Check verdict card with a clear verdict/reason, suggested chip and exit plan, the exact limitation line, and read-only attestation fields.
- Provide a Verify button that canonicalizes the displayed payload and re-computes its SHA-256 locally in the browser. Clearly distinguish a local payload/hash match from an on-chain transaction lookup or proof of inclusion.
- Keep sample signatures, explorer links and submission status explicitly labeled as placeholders when nothing was submitted. Make no wallet connection, signing, transaction or network request from Verify.
- Add focused tests for canonical serialization and matching/mismatching hashes; keep the verdict card within DESIGN.md's quiet editorial system while adding a little more visual hierarchy.
- After implementation, send screenshots and any remaining decisions/questions, then wait for approval before Review or Replay.

## Previously approved Pass 5 — shared shell, Home and Method
- Build a shared sticky site header/navigation for Home, Check, Review, Replay and Method. Keep Review and Replay visible but disabled with the exact label “Not built yet.” Add a phone slide-in drawer; its motion is CSS transitions only.
- Build Home and Method now. Keep the existing Check view working under the shared shell. Do not build Review or Replay screens in this pass; a placeholder route may explain that they are not built yet.
- Home is a single-column page ordered: hero, four numbered one-line How it works steps (Paste, Check, Size, Leave), evidence with the reusable skyline and Replay link, coverage table, linked data sources, four FAQ accordions, footer.
- Hero text is exact: eyebrow “POOL-HEALTH CHECK FOR SOLANA CALLS”; headline “Check the call before you size the bet.”; subline “Paste a Solana token. See whether you can get out, how much to put in, and when to leave.” Its input is the actual Check input flow; Try an example loads the placeholder example. Show “Read-only · No wallet connect · No account”.
- Hero blueprint has two vertical rails, horizontal rules and small square handles; quiet hatched side cells on desktop; only the rails on phones. The lower hero band contains the typed Replay-backed skyline and a SAMPLE tag while fixtures are in use.
- Call skyline is a reusable standalone component backed only by typed, precomputed `Replay.scatter` data. It settles once and never loops. It must be reusable on Replay in a later pass.
- Method presents the product-spec formulas, defaults, assumptions and limits in plain language. Every numeric default or claim comes from the product document or an explicitly labeled typed fixture.
- Data-source links include CoinGecko API, SmugCalls dataset (CC0), Jupiter quotes and Solana Memo attestation. Footer includes CoinGecko attribution, SmugCalls credit/CC0 and the disclaimer.
- Four FAQs: “Is this advice?”, “Does it need my wallet?”, “What does Go mean?”, “How is it computed?”
- No stock photos, video, hotlinked media, glow, avatars/testimonials, fake aggregate stats, emoji, or animation beyond the skyline settle and CSS transitions. Use editorial serif headlines (Newsreader/Georgia) and Inter for all other interface text; bundle fonts locally. Test mobile at 375px.
- Run axe checks on Home and Check/result; serious or critical axe violations fail the check. Run Lighthouse with mobile settings on Home and Check/result and report Performance, Accessibility and Best Practices. Fix code-caused scores below 90 where feasible and report remaining limitations.
- Capture desktop and 375px screenshots for the approval review. After delivery, stop and wait for approval.

## Retained Check product requirements
- Read-only React + TypeScript frontend; no login, wallet connect, backend service, or live swap execution in this pass.
- An obviously fake example mint is labeled as an example; never pair invented fixture data with a real token. Fixture-backed sections show `SAMPLE DATA` and a small `Sample` tag. Never claim that fixture values came from chain lookup or a live Jupiter quote.
- Typed `CheckResult`, `ReviewResult` and `Replay` contracts remain the data boundary. Fixtures are served by the data adapter; future API keys stay server-side.
- Existing Check flow remains: risk snapshot, sellability and impact chart, sizing, verdict card, read-only attestation fields, and states that do not render blank. Permalink query parameters carry mint and bankroll, never secrets.
- Impact chart shows round percentage ticks, direct threshold labels, no grey area fill, a selected-size marker, x/y units, readable mobile labels, and a text summary that matches the plotted samples. Fixture impact is computed from pool liquidity using `R_q ≈ poolLiquidityUsd / 2` and `impact ≈ V / (R_q + V)`; retain its unit test.
- Call-source attribution belongs in the footer, not the Check section. Preserve the required verdict limitation exactly: “Doesn't detect linked-wallet clusters, dev selling, paid promotion or MEV. A Go is a pool-health read, not a safety certificate.”
- Existing method details stay collapsed by default. Loading, error, rate-limited cached/timestamp, no-route and quote-unavailable states remain explicit where applicable.

## Pass workflow
After this Pass 5 review is delivered, do not start Pass 2 until the owner approves. Once approved, return to Pass 2 (verdict card, attestation fields and Verify button), then proceed to Review and Replay in the stated sequence. Send screenshots and a short decisions/questions list after each pass and wait for approval before the next.
