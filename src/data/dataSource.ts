import { EXAMPLE_MINT, SAMPLE_CHECK } from "./fixtures";
import { computeImpactCurve } from "../lib/impact";
import type { CheckResult } from "../types";

declare const API_BASE_URL: string | undefined;

const REQUEST_TIMEOUT_MS = 10_000;
const responseCache = new Map<string, { result: CheckResult; cachedAt: string }>();

function cacheKey(mint: string, bankrollUsd: number, sellSizeUsd: number) {
  return `${mint}\u0000${bankrollUsd}\u0000${sellSizeUsd}`;
}

export class NoSampleDataError extends Error {
  constructor() {
    super("No sample result is available for this mint.");
    this.name = "NoSampleDataError";
  }
}

export class RateLimitedError extends Error {
  constructor() {
    super("The check service is rate-limited. No cached copy is available for this request.");
    this.name = "RateLimitedError";
  }
}

export class CheckTimeoutError extends Error {
  constructor() {
    super("The check service did not respond within 10 seconds. Try again later.");
    this.name = "CheckTimeoutError";
  }
}

export function getSampleCheck(): CheckResult {
  const liquidity = SAMPLE_CHECK.sellability.currentPoolLiquidityUsd ?? 0;
  const sellSizeUsd = SAMPLE_CHECK.sellability.sellSizeUsd;
  const impactCurve = computeImpactCurve(liquidity, SAMPLE_CHECK.sellability.impactSizesUsd);
  const priceImpactPct = impactCurve.find((point) => point.sellSizeUsd === sellSizeUsd)?.impactPct ?? 0;
  return {
    ...SAMPLE_CHECK,
    sellability: {
      ...SAMPLE_CHECK.sellability,
      impactCurve,
      priceImpactPct,
      amountOutUsd: sellSizeUsd * (1 - priceImpactPct / 100),
    },
  };
}

export async function getCheckResult(mint: string, bankrollUsd: number, sellSizeUsd: number): Promise<CheckResult> {
  const baseUrl = typeof API_BASE_URL === "string" ? API_BASE_URL.trim() : "";
  if (baseUrl) {
    const baseWithSlash = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    const url = new URL("check", baseWithSlash);
    url.searchParams.set("mint", mint);
    url.searchParams.set("bankroll", String(bankrollUsd));
    url.searchParams.set("sellSizeUsd", String(sellSizeUsd));
    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "TimeoutError") throw new CheckTimeoutError();
      throw cause;
    }
    if (response.status === 429) {
      const cached = responseCache.get(cacheKey(mint, bankrollUsd, sellSizeUsd));
      if (cached) return { ...cached.result, cacheState: { status: "rate_limited_cached", cachedAt: cached.cachedAt } };
      throw new RateLimitedError();
    }
    if (!response.ok) throw new Error(`The check service returned ${response.status}.`);
    const result = (await response.json()) as CheckResult;
    const cachedAt = new Date().toISOString();
    responseCache.set(cacheKey(mint, bankrollUsd, sellSizeUsd), { result, cachedAt });
    return result;
  }
  if (mint !== EXAMPLE_MINT) throw new NoSampleDataError();
  return getSampleCheck();
}
