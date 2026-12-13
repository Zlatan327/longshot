import type { CheckResult } from "../types";

export const EXAMPLE_MINT = "EXAMPLE-ONLY-NOT-A-REAL-MINT";

export const DEMO_RULES = {
  chipPct: 5,
  poolLiquidityCapPct: 2.5,
  maximumChipRiskPct: 5,
  impactThresholds: [
    { valuePct: 5, label: "5% review band" },
    { valuePct: 10, label: "10% high-impact band" },
  ],
};

export const SAMPLE_CHECK: CheckResult = {
  id: "sample-check-001",
  mint: EXAMPLE_MINT,
  symbol: "EXAMPLE",
  isExample: true,
  source: "fixture",
  dataAsOf: "2026-12-12 20:00 UTC (sample fixture)",
  risk: {
    state: "ready",
    sourceNote: "Sample statuses only; no chain or token lookup was made.",
    flags: [
      { key: "mint-authority", label: "Mint authority", tone: "clear", meaning: "None returned for this example." },
      { key: "freeze-authority", label: "Freeze authority", tone: "clear", meaning: "None returned for this example." },
      { key: "transfer-fee", label: "Transfer fee", tone: "clear", meaning: "No fee flagged in this example." },
      { key: "permanent-delegate", label: "Permanent delegate", tone: "clear", meaning: "None returned for this example." },
      { key: "transfer-hook", label: "Transfer hook", tone: "clear", meaning: "None returned for this example." },
      { key: "non-transferable", label: "Non-transferable extension", tone: "clear", meaning: "Not flagged in this clearly synthetic example." },
      { key: "default-frozen", label: "Frozen default account state", tone: "clear", meaning: "Not flagged in this clearly synthetic example." },
      { key: "top-holder", label: "Top-holder concentration", tone: "caution", meaning: "A soft flag is present in this example." },
    ],
  },
  sellability: {
    state: "ok",
    sellSizeUsd: 50,
    amountOutUsd: 48.1,
    priceImpactPct: 3.8,
    currentPoolLiquidityUsd: 18000,
    impactSizesUsd: [1, 5, 10, 25, 50, 100, 250, 450],
    impactCurve: [],
    impactThresholds: DEMO_RULES.impactThresholds,
    quoteAsOf: "2026-12-12 20:00 UTC (sample fixture)",
    note: "No Jupiter quote was requested. These impact values are estimated from the sample pool liquidity.",
  },
  sizing: {
    bankrollUsd: 1000,
    chipPct: DEMO_RULES.chipPct,
    chipUsd: 50,
    verdictScale: 0.5,
    positionCapUsd: 450,
    suggestedUsd: 25,
    capReason: "The sample pool cap does not reduce this half-chip.",
    assumptions: {
      poolLiquidityCapPct: DEMO_RULES.poolLiquidityCapPct,
      maximumChipRiskPct: DEMO_RULES.maximumChipRiskPct,
    },
  },
  verdict: {
    label: "go_small",
    reason: "One soft flag points to a smaller sample chip.",
    chipSizeUsd: 25,
    exitPlan: "Example only: pull the initial stake at 2×; leave if liquidity drops 30%.",
    attestation: {
      hash: "1688fc173e4fc87ee0956b062887e30c4237ef91a28fd9a7d74df85f5bc4d1fe",
      explorerUrl: "https://explorer.solana.com/",
      signature: "SAMPLE_SIGNATURE_NOT_SUBMITTED",
      cluster: "devnet (sample; not submitted)",
      payload: { sample: true, mint: EXAMPLE_MINT, verdict: "go_small" },
      submitted: false,
    },
  },
};
