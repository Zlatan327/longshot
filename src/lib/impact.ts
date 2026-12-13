import type { ImpactPoint } from "../types";

export const ASSUMED_FEE_PCT = 1;

export function computeImpactCurve(poolLiquidityUsd: number, sellSizesUsd: number[], feePct = ASSUMED_FEE_PCT): ImpactPoint[] {
  if (!Number.isFinite(poolLiquidityUsd) || poolLiquidityUsd <= 0) return [];
  const quoteReserveUsd = poolLiquidityUsd / 2;
  return sellSizesUsd
    .filter((size) => Number.isFinite(size) && size > 0)
    .map((sellSizeUsd) => ({
      sellSizeUsd,
      impactPct: (sellSizeUsd / (quoteReserveUsd + sellSizeUsd)) * 100 + feePct,
    }));
}
