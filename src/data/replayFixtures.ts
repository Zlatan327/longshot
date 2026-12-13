import type { Replay, VerdictLabel } from "../types";

/** Static demo data only. All fixture-backed consumers must expose the Sample label. */
const syntheticGrades: VerdictLabel[] = [
  "go", "go_small", "wait", "skip", "go_small", "go", "skip", "wait",
  "go", "wait", "go_small", "skip", "go", "go_small", "wait", "skip",
];

export const SAMPLE_REPLAY: Replay = {
  windowStart: "2026-11-28T00:00:00Z",
  windowEnd: "2026-12-11T23:59:59Z",
  sampleSize: 16,
  initialBankrollUsd: 1000,
  delayMinutes: 5,
  frictionPct: 3,
  horizonHours: 24,
  rolloverEnabled: false,
  curve: [],
  scatter: [
    { callId: "synthetic-fixture-001", publishedMultiple: 2.2, followerRealisticMultiple: 1.5, outcome: "included", grade: syntheticGrades[0] },
    { callId: "synthetic-fixture-002", publishedMultiple: 1.4, followerRealisticMultiple: 0.92, outcome: "included", grade: syntheticGrades[1] },
    { callId: "synthetic-fixture-003", publishedMultiple: 4.8, followerRealisticMultiple: 2.2, outcome: "included", grade: syntheticGrades[2] },
    { callId: "synthetic-fixture-004", publishedMultiple: 1.08, followerRealisticMultiple: 0.74, outcome: "included", grade: syntheticGrades[3] },
    { callId: "synthetic-fixture-005", publishedMultiple: 3.2, followerRealisticMultiple: 1.8, outcome: "included", grade: syntheticGrades[4] },
    { callId: "synthetic-fixture-006", publishedMultiple: 1.7, followerRealisticMultiple: 1.1, outcome: "included", grade: syntheticGrades[5] },
    { callId: "synthetic-fixture-007", publishedMultiple: 8.6, followerRealisticMultiple: 4.1, outcome: "included", grade: syntheticGrades[6] },
    { callId: "synthetic-fixture-008", publishedMultiple: 0.82, followerRealisticMultiple: 0.66, outcome: "excluded", grade: syntheticGrades[7] },
    { callId: "synthetic-fixture-009", publishedMultiple: 2.7, followerRealisticMultiple: 1.4, outcome: "included", grade: syntheticGrades[8] },
    { callId: "synthetic-fixture-010", publishedMultiple: 1.2, followerRealisticMultiple: 0.81, outcome: "included", grade: syntheticGrades[9] },
    { callId: "synthetic-fixture-011", publishedMultiple: 5.6, followerRealisticMultiple: 2.7, outcome: "included", grade: syntheticGrades[10] },
    { callId: "synthetic-fixture-012", publishedMultiple: 1.05, followerRealisticMultiple: 0.78, outcome: "included", grade: syntheticGrades[11] },
    { callId: "synthetic-fixture-013", publishedMultiple: 3.9, followerRealisticMultiple: 2.15, outcome: "included", grade: syntheticGrades[12] },
    { callId: "synthetic-fixture-014", publishedMultiple: 0.72, followerRealisticMultiple: 0.58, outcome: "excluded", grade: syntheticGrades[13] },
    { callId: "synthetic-fixture-015", publishedMultiple: 2.45, followerRealisticMultiple: 1.32, outcome: "included", grade: syntheticGrades[14] },
    { callId: "synthetic-fixture-016", publishedMultiple: 1.55, followerRealisticMultiple: 1.02, outcome: "included", grade: syntheticGrades[15] },
  ],
  receipts: [],
  tiles: {
    traderAFinalBalanceUsd: 1000,
    traderBFinalBalanceUsd: 1000,
    traderAMaxDrawdownPct: 0,
    traderBMaxDrawdownPct: 0,
    traderAPlaysSurvived: 0,
    traderBPlaysSurvived: 0,
    callsIncluded: 14,
    callsExcluded: 2,
  },
  includedCount: 14,
  excludedCount: 2,
  assumptionsCaption: "Synthetic fixtures only; these values are not observed calls or a factual backtest. Five-minute entry delay, 24-hour horizon and 3% assumed round-trip friction.",
};
