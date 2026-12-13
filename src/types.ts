export type DataState = "ready" | "loading" | "empty" | "error";
export type QuoteStatus = "ok" | "high_impact" | "no_route" | "unavailable" | "loading" | "empty" | "error";
export type VerdictLabel = "go" | "go_small" | "wait" | "skip";
export type RiskTone = "clear" | "caution" | "critical" | "unknown";

export interface RiskFlag {
  key: string;
  label: string;
  tone: RiskTone;
  meaning: string;
}

export interface RiskSnapshot {
  state: DataState;
  flags: RiskFlag[];
  sourceNote: string;
}

export interface ImpactPoint {
  sellSizeUsd: number;
  impactPct: number;
}

export interface ImpactThreshold {
  valuePct: number;
  label: string;
}

export interface Sellability {
  state: QuoteStatus;
  sellSizeUsd: number;
  amountOutUsd?: number;
  priceImpactPct?: number;
  currentPoolLiquidityUsd?: number;
  impactSizesUsd: number[];
  impactCurve: ImpactPoint[];
  impactThresholds: ImpactThreshold[];
  quoteAsOf: string;
  note: string;
}

export interface Sizing {
  bankrollUsd: number;
  chipPct: number;
  chipUsd: number;
  verdictScale: number;
  positionCapUsd: number;
  suggestedUsd: number;
  capReason: string;
  assumptions: {
    poolLiquidityCapPct: number;
    maximumChipRiskPct: number;
  };
}

export interface Attestation {
  hash: string;
  explorerUrl: string;
  signature: string;
  cluster: string;
  payload: Record<string, unknown>;
  submitted: boolean;
}

export interface Verdict {
  label: VerdictLabel;
  reason: string;
  chipSizeUsd: number;
  exitPlan: string;
  attestation: Attestation;
}

export interface CheckResult {
  id: string;
  mint: string;
  symbol: string;
  isExample: boolean;
  source: "fixture" | "api";
  dataAsOf: string;
  risk: RiskSnapshot;
  sellability: Sellability;
  sizing: Sizing;
  verdict: Verdict;
  cacheState?: { status: "rate_limited_cached"; cachedAt: string };
}

export interface ReviewResult {
  callId: string;
  mint: string;
  callTime: string;
  marketCapAtCallUsd: number;
  publishedPeakMultiple: number;
  delayedEntryPeakMultiple: number;
  heldToNowMultiple: number;
  delayMinutes: number;
  pricePath: Array<{ minute: number; priceUsd: number }>;
  verdict: Verdict;
  includedInReplay: boolean;
  exclusionReason?: string;
}

export interface ReplayCurvePoint {
  callNumber: number;
  timestamp: string;
  traderABankrollUsd: number;
  traderBBankrollUsd: number;
}

export type ReplayScatterPoint = {
  callId: string;
  publishedMultiple: number;
  followerRealisticMultiple: number;
  outcome: "included";
  grade: VerdictLabel;
} | {
  callId: string;
  publishedMultiple: number;
  followerRealisticMultiple: number;
  outcome: "excluded";
  grade?: VerdictLabel;
};

export interface ReplayReceipt {
  callId: string;
  timestamp: string;
  mint: string;
  verdict: VerdictLabel;
  traderAChangeUsd: number;
  traderBChangeUsd: number;
  reason: string;
}

export interface ReplayTiles {
  traderAFinalBalanceUsd: number;
  traderBFinalBalanceUsd: number;
  traderAMaxDrawdownPct: number;
  traderBMaxDrawdownPct: number;
  traderAPlaysSurvived: number;
  traderBPlaysSurvived: number;
  traderAMissedForLackOfCash: number;
  traderBMissedForLackOfCash: number;
  callsIncluded: number;
  callsExcluded: number;
}

export interface Replay {
  windowStart: string;
  windowEnd: string;
  sampleSize: number;
  initialBankrollUsd: number;
  delayMinutes: number;
  frictionPct: number;
  horizonHours: number;
  traderAFixedStakePct: number;
  traderBStopLossPct: number;
  traderBTakePrincipalMultiple: number;
  curve: ReplayCurvePoint[];
  scatter: ReplayScatterPoint[];
  receipts: ReplayReceipt[];
  tiles: ReplayTiles;
  includedCount: number;
  excludedCount: number;
  assumptionsCaption: string;
}
