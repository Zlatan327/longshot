import { describe, expect, it } from "vitest";
import { calculateSizing } from "./sizing";

const assumptions = { chipPct: 5, poolLiquidityCapPct: 2.5 };

describe("calculateSizing", () => {
  it("sizes a half-chip for Go small", () => {
    expect(calculateSizing(1000, assumptions.chipPct, "go_small", 18000, assumptions.poolLiquidityCapPct, 1))
      .toEqual({ chipUsd: 50, positionCapUsd: 450, suggestedUsd: 25, verdictScale: 0.5 });
  });

  it("sizes a quarter-chip for Go small with two or more flags", () => {
    expect(calculateSizing(1000, assumptions.chipPct, "go_small", 18000, assumptions.poolLiquidityCapPct, 2))
      .toEqual({ chipUsd: 50, positionCapUsd: 450, suggestedUsd: 12.5, verdictScale: 0.25 });
  });

  it("caps a Go position at the pool liquidity limit", () => {
    expect(calculateSizing(1000, assumptions.chipPct, "go", 400, assumptions.poolLiquidityCapPct, 0).suggestedUsd)
      .toBe(10);
  });

  it("sizes no position for Wait or Skip", () => {
    expect(calculateSizing(1000, assumptions.chipPct, "wait", 18000, assumptions.poolLiquidityCapPct, 0).suggestedUsd)
      .toBe(0);
    expect(calculateSizing(1000, assumptions.chipPct, "skip", 18000, assumptions.poolLiquidityCapPct, 0).suggestedUsd)
      .toBe(0);
  });

  it("returns a zero chip for blank or zero bankroll values", () => {
    expect(calculateSizing(0, assumptions.chipPct, "go", 18000, assumptions.poolLiquidityCapPct, 0).suggestedUsd).toBe(0);
    expect(calculateSizing(Number.NaN, assumptions.chipPct, "go", 18000, assumptions.poolLiquidityCapPct, 0).suggestedUsd).toBe(0);
  });
});
