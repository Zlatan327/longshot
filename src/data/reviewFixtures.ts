import type { ReviewResult } from "../types";

const placeholderAttestation = {
  hash: "SAMPLE_HASH_NOT_COMPUTED",
  explorerUrl: "https://explorer.solana.com/",
  signature: "SAMPLE_NOT_SUBMITTED",
  cluster: "sample only",
  payload: { fixture: true },
  submitted: false,
};

/** Static sample records only; no values are sourced from actual call history. */
export const SAMPLE_REVIEWS: ReviewResult[] = [
  {
    callId: "synthetic-review-001",
    mint: "SAMPLE_MINT_A",
    callTime: "2026-12-01T12:00:00Z",
    marketCapAtCallUsd: 125_000,
    publishedPeakMultiple: 3.4,
    delayedEntryPeakMultiple: 2.1,
    heldToNowMultiple: 1.6,
    delayMinutes: 5,
    pricePath: [
      { minute: 0, priceUsd: 1 }, { minute: 5, priceUsd: 1.12 }, { minute: 30, priceUsd: 1.8 }, { minute: 120, priceUsd: 2.1 }, { minute: 1440, priceUsd: 1.6 },
    ],
    verdict: { label: "go", reason: "Sample verdict; not an observed call decision.", chipSizeUsd: 50, exitPlan: "Sample exit plan only.", attestation: placeholderAttestation },
    includedInReplay: true,
  },
  {
    callId: "synthetic-review-002",
    mint: "SAMPLE_MINT_B",
    callTime: "2026-12-04T09:30:00Z",
    marketCapAtCallUsd: 78_000,
    publishedPeakMultiple: 5.1,
    delayedEntryPeakMultiple: 1.3,
    heldToNowMultiple: 0.7,
    delayMinutes: 5,
    pricePath: [
      { minute: 0, priceUsd: 1 }, { minute: 5, priceUsd: 0.96 }, { minute: 30, priceUsd: 1.1 }, { minute: 120, priceUsd: 1.3 }, { minute: 1440, priceUsd: 0.7 },
    ],
    verdict: { label: "wait", reason: "Sample verdict; no real token was checked.", chipSizeUsd: 0, exitPlan: "No sample position.", attestation: placeholderAttestation },
    includedInReplay: false,
    exclusionReason: "Fewer than 30 trades at entry (sample rule).",
  },
  {
    callId: "synthetic-review-003",
    mint: "SAMPLE_MINT_C",
    callTime: "2026-12-08T16:15:00Z",
    marketCapAtCallUsd: 210_000,
    publishedPeakMultiple: 1.9,
    delayedEntryPeakMultiple: 1.1,
    heldToNowMultiple: 0.9,
    delayMinutes: 5,
    pricePath: [
      { minute: 0, priceUsd: 1 }, { minute: 5, priceUsd: 1.02 }, { minute: 30, priceUsd: 1.1 }, { minute: 120, priceUsd: 1 }, { minute: 1440, priceUsd: 0.9 },
    ],
    verdict: { label: "skip", reason: "Sample verdict; this is not a live safety check.", chipSizeUsd: 0, exitPlan: "No sample position.", attestation: placeholderAttestation },
    includedInReplay: true,
  },
];
