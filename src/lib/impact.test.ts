import { describe, expect, it } from "vitest";
import { ASSUMED_FEE_PCT, computeImpactCurve } from "./impact";

describe("computeImpactCurve", () => {
  it("computes shortfall from half-liquidity quote reserve and adds the assumed fee", () => {
    const point = computeImpactCurve(18_000, [50])[0];
    expect(point.sellSizeUsd).toBe(50);
    expect(point.impactPct).toBeCloseTo((50 / (9_000 + 50)) * 100 + ASSUMED_FEE_PCT, 8);
  });
});
