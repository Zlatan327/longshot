import type { Sizing, VerdictLabel } from "../types";

export function calculateSizing(
  bankrollUsd: number,
  chipPct: number,
  verdict: VerdictLabel,
  poolLiquidityUsd: number,
  poolLiquidityCapPct: number,
  softFlagCount: number,
): Pick<Sizing, "chipUsd" | "positionCapUsd" | "suggestedUsd" | "verdictScale"> {
  const safeBankroll = Number.isFinite(bankrollUsd) && bankrollUsd > 0 ? bankrollUsd : 0;
  const safeChipPct = Number.isFinite(chipPct) && chipPct > 0 ? chipPct : 0;
  const safeLiquidity = Number.isFinite(poolLiquidityUsd) && poolLiquidityUsd > 0 ? poolLiquidityUsd : 0;
  const verdictScale = verdict === "go" ? 1 : verdict === "go_small" ? (softFlagCount >= 2 ? 0.25 : 0.5) : 0;
  const chipUsd = safeBankroll * (safeChipPct / 100);
  const positionCapUsd = safeLiquidity * (poolLiquidityCapPct / 100);
  const suggestedUsd = Math.min(chipUsd * verdictScale, positionCapUsd);
  return { chipUsd, positionCapUsd, suggestedUsd, verdictScale };
}
