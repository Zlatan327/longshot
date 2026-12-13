# Longshot design system

## Principles
Calm, sectioned, quiet. The product should read like a well-edited documentation site: one idea at a time, plain answers first, methods behind disclosure. Keep every page single-column in its reading flow; the desktop Home may use a framed hero, but no dashboard layout. Preserve the existing Check experience. Motion is limited to one short skyline settle on first render, the existing brief state fade, and CSS-only drawer transitions.

## Color tokens

| CSS variable | Value | Use |
| --- | --- | --- |
| `--paper` | `#fbf7ef` | Natural warm-cream page background |
| `--surface` | `#fffdf9` | Soft-white inputs and neutral content surfaces |
| `--hero-surface` | `#fff5e4` | Pale cream-yellow hero background |
| `--ink` | `#281e1b` | Primary text |
| `--muted` | `#6b605b` | Secondary copy and captions |
| `--line` | `#e7ded8` | Warm hairline rules and separators |
| `--accent` | `#b3261e` | Deep-red primary action and links |
| `--focus` | `#941f18` | Visible keyboard focus outline |
| `--yellow` | `#efc64c` | Restrained highlight and sample/caution emphasis |
| `--yellow-soft` | `#fff2c9` | Pale-yellow sample and caution surfaces |
| `--red-soft` | `#f8e8e5` | Pale-red critical, error and action-hover surfaces |
| `--risk-clear` | `#4c5750` | Neutral clear risk status, always paired with text |
| `--risk-caution` | `#725500` | Dark-yellow caution status, always paired with text |
| `--risk-critical` | `#a6221b` | Red critical status, always paired with text |
| `--risk-unknown` | `#59534f` | Unknown risk status, always paired with text |

Use a natural warm-cream page background, soft-white content surfaces and a pale cream-yellow hero. Deep red is reserved for primary actions and critical states; yellow is used sparingly for sample notices, cautions and highlighted data. Pale red is limited to errors and critical cues. Keep clear and unknown statuses neutral. Pair every status color with a text label and preserve readable contrast.

## Typography
Editorial serif headlines: Newsreader, with Georgia and serif fallbacks. Inter is used for all other interface text, with system sans-serif fallbacks. DM Mono or system monospace is reserved for mints, hashes and tabular financial figures. Fixed type scale: hero 42px desktop / 34px mobile; page title 34px; section title 21px; body 14–16px; caption 11–13px. Use weight, line-height and whitespace for hierarchy. Figures use tabular numerals. Fonts are bundled locally; do not hotlink font files.

## Spacing and dimensions
Use a 4px base spacing unit and multiples: 4, 8, 12, 16, 24, 32, 48, 64px. Main reading column: about 760px. Desktop page container: up to 1180px. Keep a single-column reading flow and verify at 375px wide. At 375px the hero blueprint frame collapses to its two vertical rails and the hatched side cells disappear.

## Section anatomy
Sections have a title, then one plain sentence stating the takeaway, then the content. Separate sections with whitespace and hairline rules, never heavy cards or shadows. Show the answer first; put methods, assumptions and raw numbers behind a collapsed native disclosure. Fixture-backed content has a visible `SAMPLE DATA` banner and a small `Sample` tag at each applicable section. Keep copy independent of the data source wherever practical.

Home order is fixed: framed hero and Check input; four numbered one-line How it works steps separated by hairlines; evidence and skyline; coverage table; linked data sources; four FAQ disclosures; footer. Home, Check, Review, Replay and Method use the same sticky navigation shell. Mobile navigation is a slide-in drawer using CSS transitions only; all five routes are active.

Coverage and source lists are plain text/table links, not logos or cards. The footer carries CoinGecko attribution, SmugCalls/CC0 credit and the disclaimer: “Pool-health reads, not advice; the replay is a simulation.”

## Reusable call skyline
`CallSkyline` is a standalone, data-driven component. Its public input is a typed `Replay` object and it plots `Replay.scatter` only; do not synthesize points in the component or fetch data at render time. Use direct series labels for published peak and follower-realistic multiple, a log multiple scale, a visible `SAMPLE` marker for fixtures, and a caption sourced from the Replay window/delay/friction fields. It must also work on the future Replay route without page-specific assumptions. The skyline settles once on first render and never loops; respect `prefers-reduced-motion`. It has no tooltip requirement if all values can be read from its accessible text table; in future Replay it may receive exact-value details from its caller.

## Blueprint hero frame
Frame the Home hero with two fine vertical rails, horizontal hairlines and small square intersection handles. On desktop add quiet hatched side cells; on phones keep only the two rails. Hatching is a small, static rule texture, the sole exception to the no-gradient visual rule; no smooth gradients, glow or drop shadows. The skyline sits in the lower hero band, bounded by hairlines.

## Banned
No stock photography, video, hotlinked media, glow, neon crypto styling, glassmorphism, dark mode, emoji, avatars, testimonials, fake aggregate claims, lorem ipsum, decorative icons on every row, animated counters, confetti, unnecessary tooltips, extra accent colors beyond the red/yellow palette, heavy card shadows, or dashboard widgets. No animation library, extra icon library or token build pipeline. The blueprint hatch texture is the only authorized patterned background.

## Copy rules
Use short, plain, specific sentences. Avoid hype words such as “powerful,” “seamless,” “supercharge,” “unlock,” “AI-powered” and “revolutionary.” Never say “safe” or “guaranteed.” Verdicts are pool-health reads, not advice. Every verdict carries exactly: “Doesn't detect linked-wallet clusters, dev selling, paid promotion or MEV. A Go is a pool-health read, not a safety certificate.”

## Typography deviation record
This Pass 5 request explicitly supersedes the earlier one-sans (`DM Sans`) direction. Headlines now use locally bundled Newsreader with Georgia fallback; Inter is used for all remaining interface text.
