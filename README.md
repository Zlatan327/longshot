# Longshot

Longshot is a read-only pool-health frontend for Solana token calls. It shows listed risk signals, sellability estimates, bankroll sizing, a verdict and a local attestation-hash check. A Go is not a safety certificate or a recommendation. Fixture-backed data is clearly labeled and is not live market data or a factual backtest.

## Setup

Requirements: Node.js 22 or newer and pnpm 11.25.0.

```sh
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

`API_BASE_URL` is optional. Leave it blank to use the clearly labeled example fixture. When set, it points to a separate backend; no API secret belongs in this browser project. The frontend requests the `check` endpoint beneath that URL and preserves a path prefix. See `.env.example` for the only frontend environment setting.

Useful checks:

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm test:axe          # separate accessibility check; not part of build
pnpm lighthouse:mobile # mobile Lighthouse run on Home and Check
```

## How CoinGecko API is used

The frontend does not call CoinGecko directly. The separate data service may use CoinGecko market and pool data to populate a typed `CheckResult`. The interface attributes market data to CoinGecko and displays the returned observation time. Current liquidity is not historical liquidity, and the displayed fixture estimate is not a live quote. API keys, if a service requires them, must stay server-side.

## How Solana is used

The current frontend is read-only: it does not connect a wallet, sign a message, submit a transaction, or query the chain from the Verify button. Verify canonicalizes the displayed payload and recalculates its SHA-256 locally in the browser. A local hash match is not proof of an on-chain transaction or inclusion. The Solana Memo program is listed as the intended attestation mechanism; no attestation is written by this frontend. Explorer URLs and signatures in sample records are placeholders.

## Screenshots

The following screenshots show the current Check, Home and Method interfaces at desktop and 375px widths. Fixture content is explicitly marked in the app.

![Home at desktop width](screenshots/pass-5-home-desktop.png)

![Home at 375px](screenshots/pass-5-home-mobile-375.png)

![Check verdict card at desktop width](screenshots/pass-2-verdict-card-desktop.png)

![Method at 375px](screenshots/pass-5-method-mobile-375.png)
