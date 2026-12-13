import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { DeferredImpactChart } from "../components/DeferredImpactChart";
import { getCheckResult, getSampleCheck, NoSampleDataError } from "../data/dataSource";
import { EXAMPLE_MINT } from "../data/fixtures";
import { verifyPayloadHash } from "../lib/attestation";
import { calculateSizing } from "../lib/sizing";
import type { CheckResult, QuoteStatus, RiskFlag, RiskTone } from "../types";

const LIMITATION = "Doesn't detect linked-wallet clusters, dev selling, paid promotion or MEV. A Go is a pool-health read, not a safety certificate.";

const usd = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const pct = (value: number) => `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}%`;

function initialQuery() {
  const query = new URLSearchParams(window.location.search);
  const mint = query.get("mint") || EXAMPLE_MINT;
  const queryBankroll = Number(query.get("bankroll"));
  return {
    mint,
    bankroll: query.has("bankroll") && Number.isFinite(queryBankroll) && queryBankroll >= 0 ? queryBankroll : getSampleCheck().sizing.bankrollUsd,
    hasMint: query.has("mint"),
  };
}

function writePermalink(mint: string, bankroll: number) {
  const query = new URLSearchParams();
  query.set("mint", mint);
  query.set("bankroll", String(bankroll));
  window.history.replaceState({}, "", `${window.location.pathname}?${query.toString()}${window.location.hash}`);
}

function impactAtSize(points: CheckResult["sellability"]["impactCurve"], size: number): number {
  if (points.length === 0) return 0;
  const ordered = [...points].sort((a, b) => a.sellSizeUsd - b.sellSizeUsd);
  const upperIndex = ordered.findIndex((point) => point.sellSizeUsd >= size);
  if (upperIndex <= 0) return ordered[0].impactPct;
  if (upperIndex < 0) return ordered[ordered.length - 1].impactPct;
  const lower = ordered[upperIndex - 1];
  const upper = ordered[upperIndex];
  const share = (size - lower.sellSizeUsd) / (upper.sellSizeUsd - lower.sellSizeUsd);
  return lower.impactPct + (upper.impactPct - lower.impactPct) * share;
}

function formatVerdict(label: CheckResult["verdict"]["label"]) {
  return ({ go: "Go", go_small: "Go small", wait: "Wait", skip: "Skip" })[label];
}

function formatQuoteStatus(status: QuoteStatus) {
  return ({
    ok: "OK",
    high_impact: "High impact",
    no_route: "No route found",
    unavailable: "Quote unavailable",
    loading: "Loading quote",
    empty: "No quote data",
    error: "Quote error",
  })[status];
}

function riskClass(tone: RiskTone) {
  return `risk-tone risk-tone--${tone}`;
}

function Section({ id, title, takeaway, sample, children }: { id: string; title: string; takeaway: string; sample: boolean; children: ReactNode }) {
  return (
    <section className="content-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-heading-row"><h2 id={`${id}-title`}>{title}</h2>{sample && <span className="section-sample-tag">Sample</span>}</div>
      <p className="section-takeaway">{takeaway}</p>
      <div className="section-content">{children}</div>
    </section>
  );
}

function StateMessage({ state, error, emptyText }: { state: "loading" | "empty" | "error"; error?: string; emptyText: string }) {
  const content = state === "loading" ? "Loading the check…" : state === "error" ? error || "This section could not be loaded." : emptyText;
  return <div className={`state-message state-message--${state}`} role={state === "error" ? "alert" : "status"}>{content}</div>;
}

function RiskList({ flags }: { flags: RiskFlag[] }) {
  if (flags.length === 0) return <StateMessage state="empty" emptyText="No risk fields were returned for this check." />;
  return (
    <dl className="risk-list">
      {flags.map((flag) => (
        <div className="risk-row" key={flag.key}>
          <dt>{flag.label}</dt>
          <dd><span className={riskClass(flag.tone)}>{flag.tone === "clear" ? "Clear" : flag.tone === "caution" ? "Caution" : flag.tone === "critical" ? "Flag" : "Unknown"}</span><span className="risk-meaning">{flag.meaning}</span></dd>
        </div>
      ))}
    </dl>
  );
}

export default function CheckPage() {
  const initial = useMemo(initialQuery, []);
  const [mint, setMint] = useState(initial.mint);
  const [bankrollUsd, setBankrollUsd] = useState(initial.bankroll);
  const [chipPct, setChipPct] = useState(getSampleCheck().sizing.chipPct);
  const [sellSizeUsd, setSellSizeUsd] = useState(getSampleCheck().sellability.sellSizeUsd);
  const [result, setResult] = useState<CheckResult | null>(() => initial.mint === EXAMPLE_MINT ? getSampleCheck() : null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const [requestedInitialLink, setRequestedInitialLink] = useState(false);
  const [verification, setVerification] = useState<{ status: "idle" | "checking" | "match" | "mismatch" | "error"; computedHash?: string; message?: string }>({ status: "idle" });

  useEffect(() => {
    if (initial.hasMint && initial.mint !== EXAMPLE_MINT && !requestedInitialLink) {
      setRequestedInitialLink(true);
      const base = typeof API_BASE_URL === "string" ? API_BASE_URL.trim() : "";
      if (base) void submitCheck(initial.mint, initial.bankroll, sellSizeUsd);
      else setError("No sample data is available for this mint. Configure the separate API or restore the example address.");
    }
  }, [initial, requestedInitialLink, sellSizeUsd]);

  const displayResult = useMemo(() => {
    if (!result) return null;
    if (result.source !== "fixture") return result;
    const sizing = calculateSizing(
      bankrollUsd,
      chipPct,
      result.verdict.label,
      result.sellability.currentPoolLiquidityUsd ?? 0,
      result.sizing.assumptions.poolLiquidityCapPct,
      result.risk.flags.filter((flag) => flag.tone === "caution").length,
    );
    return {
      ...result,
      sizing: { ...result.sizing, bankrollUsd, chipPct, ...sizing },
      verdict: { ...result.verdict, chipSizeUsd: sizing.suggestedUsd },
    };
  }, [result, bankrollUsd, chipPct]);

  const sample = displayResult?.source === "fixture";
  const selectedImpact = displayResult?.source === "fixture"
    ? impactAtSize(displayResult.sellability.impactCurve, sellSizeUsd)
    : displayResult?.sellability.priceImpactPct ?? 0;
  const isHighImpact = displayResult?.source === "fixture" && displayResult.sellability.impactThresholds.some((threshold) => selectedImpact >= threshold.valuePct);
  const quoteAmountOut = displayResult?.source === "fixture" ? sellSizeUsd * (1 - selectedImpact / 100) : displayResult?.sellability.amountOutUsd;

  useEffect(() => {
    setVerification({ status: "idle" });
  }, [displayResult?.id, displayResult?.verdict.attestation.hash]);

  async function verifyAttestation() {
    const attestation = displayResult?.verdict.attestation;
    if (!attestation) return;
    setVerification({ status: "checking" });
    try {
      const result = await verifyPayloadHash(attestation.payload, attestation.hash);
      setVerification({
        status: result.matches ? "match" : "mismatch",
        computedHash: result.computedHash,
        message: result.matches ? "Payload matches the displayed SHA-256 hash." : "Payload does not match the displayed hash.",
      });
    } catch (cause) {
      setVerification({ status: "error", message: cause instanceof Error ? cause.message : "Local verification could not be completed." });
    }
  }

  function updateMint(value: string) {
    setMint(value);
    if (displayResult && value !== displayResult.mint) setResult(null);
    setError("");
  }

  async function submitCheck(nextMint = mint, nextBankroll = bankrollUsd, nextSellSize = sellSizeUsd) {
    writePermalink(nextMint, nextBankroll);
    setIsChecking(true);
    setError("");
    setResult(null);
    try {
      const data = await getCheckResult(nextMint.trim(), nextBankroll, nextSellSize);
      setResult(data);
    } catch (cause) {
      if (cause instanceof NoSampleDataError) setError("No sample data for this mint. No live API is configured, so no token results are shown.");
      else setError(cause instanceof Error ? cause.message : "The check could not be loaded.");
    } finally {
      setIsChecking(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCheck();
  }

  const indexLinks = [
    ["input", "Check a token"],
    ["risk", "Risk snapshot"],
    ["sellability", "Sellability"],
    ["sizing", "Sizing"],
    ["verdict", "Verdict"],
  ];

  const riskTakeaway = displayResult
    ? displayResult.risk.flags.some((flag) => flag.tone === "critical")
      ? "A flagged condition needs attention before any position is considered."
      : displayResult.risk.flags.some((flag) => flag.tone === "caution")
        ? "A soft flag lowers the sample verdict; it is not proof of a problem."
        : "No listed risk flag is raised in this result."
    : "Risk fields appear here when a result is available.";

  return (
    <div className="page-layout check-page-layout">
        <aside className="section-index" aria-label="Page sections">
          <p className="index-label">On this page</p>
          <nav>{indexLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
        </aside>

        <main className="main-column" id="main-content">
          <div className="page-heading">
            <h1>Check a token</h1>
            <p className="intro-copy">Read pool-health signals, see what a chip could sell for, and size the position to your bankroll.</p>
          </div>

          {sample && <div className="sample-banner" role="status"><strong>SAMPLE DATA</strong><span>Fixture data only. No chain lookup or Jupiter quote was made.</span></div>}
          {displayResult?.cacheState?.status === "rate_limited_cached" && <div className="sample-banner" role="status"><strong>RATE LIMITED</strong><span>Showing the cached copy fetched at {new Date(displayResult.cacheState.cachedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC.</span></div>}

          <Section id="input" title="Token mint" takeaway="Paste a mint to request a check; the loaded example is a fake placeholder, not a token address." sample={sample}>
            <form className="check-form" onSubmit={onSubmit}>
              <label htmlFor="mint">Token mint</label>
              <div className="mint-control">
                <input
                  id="mint"
                  name="mint"
                  value={mint}
                  onChange={(event) => updateMint(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby="mint-help"
                />
                {mint === EXAMPLE_MINT && <span className="example-label">Example</span>}
              </div>
              <p id="mint-help" className="field-help">The sample address is deliberately invalid and has no matching real token.</p>
              <div className="form-bottom-row">
                <span className="source-note">A sample mint is a placeholder, not a real token address.</span>
                <button className="primary-button" type="submit" disabled={isChecking}>{isChecking ? "Checking…" : "Check token"}</button>
              </div>
            </form>
            {error && <div className="inline-error" role="alert">{error}</div>}
          </Section>

          <Section id="risk" title="Risk snapshot" takeaway={riskTakeaway} sample={sample}>
            {isChecking ? <StateMessage state="loading" emptyText="" /> : error && !displayResult ? <StateMessage state="error" error={error} emptyText="" /> : !displayResult ? <StateMessage state="empty" emptyText="No risk data is available for this mint." /> : displayResult.risk.state === "loading" ? <StateMessage state="loading" emptyText="" /> : displayResult.risk.state === "empty" ? <StateMessage state="empty" emptyText="No risk fields were returned." /> : displayResult.risk.state === "error" ? <StateMessage state="error" error={displayResult.risk.sourceNote} emptyText="" /> : <><RiskList flags={displayResult.risk.flags} /><p className="field-help">{displayResult.risk.sourceNote}</p></>}
          </Section>

          <Section id="sellability" title="Sellability" takeaway="Execution shortfall is the share of mid-price value lost on the sale, not the post-trade price move." sample={sample}>
            {isChecking ? <StateMessage state="loading" emptyText="" /> : error && !displayResult ? <StateMessage state="error" error={error} emptyText="" /> : !displayResult ? <StateMessage state="empty" emptyText="No sellability data is available for this mint." /> : displayResult.sellability.state === "loading" ? <StateMessage state="loading" emptyText="" /> : displayResult.sellability.state === "empty" ? <StateMessage state="empty" emptyText="No quote data was returned." /> : displayResult.sellability.state === "error" ? <StateMessage state="error" error={displayResult.sellability.note} emptyText="" /> : displayResult.sellability.state === "unavailable" ? <div className="quote-unavailable" role="status"><span className="risk-tone risk-tone--unknown">Quote unavailable</span><p>{displayResult.sellability.note}</p></div> : displayResult.sellability.state === "no_route" ? <div className="quote-unavailable" role="status"><span className="risk-tone risk-tone--critical">No route found</span><p>{displayResult.sellability.note}</p></div> : <>
              <div className="quote-topline">
                <div><span className="metric-label">{sample ? "Sample estimate" : "Current quote"}</span><strong className="quote-status"><span className={`risk-tone ${isHighImpact ? "risk-tone--caution" : "risk-tone--clear"}`}>{formatQuoteStatus(isHighImpact ? "high_impact" : displayResult.sellability.state)}</span></strong></div>
                <label className="size-input-label" htmlFor="sell-size">Sell size (USD)
                  <input id="sell-size" type="number" min={displayResult.sellability.impactCurve[0]?.sellSizeUsd ?? 0} step="any" value={sellSizeUsd} disabled={displayResult.source !== "fixture"} onChange={(event) => { const value = Number(event.target.value); if (value > 0) setSellSizeUsd(value); }} onBlur={() => { writePermalink(mint, bankrollUsd); if (displayResult.source !== "fixture") void submitCheck(mint, bankrollUsd, sellSizeUsd); }} />
                </label>
              </div>
              <div className="quote-metrics">
                <div><span className="metric-label">Amount out</span><strong>{quoteAmountOut === undefined ? "Quote unavailable" : usd(quoteAmountOut)}</strong></div>
                <div><span className="metric-label">Naive mark-to-market</span><strong>{usd(sellSizeUsd)}</strong></div>
                <div><span className="metric-label">Execution shortfall</span><strong>{pct(selectedImpact)}</strong></div>
                <div><span className="metric-label">Current pool liquidity</span><strong>{displayResult.sellability.currentPoolLiquidityUsd === undefined ? "Not returned" : usd(displayResult.sellability.currentPoolLiquidityUsd)}</strong></div>
              </div>
              <p className="quote-note">{displayResult.sellability.note} {sample ? "The adjusted size and amount out are derived from this sample curve, not a live quote." : "Pool liquidity is current, not historical."}</p>
              {displayResult.sellability.impactCurve.length > 0 && <DeferredImpactChart result={displayResult} sellSizeUsd={sellSizeUsd} impactPct={selectedImpact} />}
              <details className="method-details">
                <summary>How this is computed</summary>
                <p>The sample estimates execution shortfall from a reserve-based curve and an assumed fee of about 1%; it is not a quote. Pump.fun curve tokens use virtual quote reserves, while PumpSwap pools use effective quote reserves. The real backend should provide today's Jupiter sell quote. Current liquidity is not historical liquidity, and the simple-pool approximation is weak for concentrated-liquidity pools and bonding curves.</p>
              </details>
            </>}
          </Section>

          <Section id="sizing" title="Sizing" takeaway="The suggested amount follows the bankroll, chip percentage, verdict and pool-liquidity cap." sample={sample}>
            {displayResult ? <>
              <div className="sizing-inputs">
                <label htmlFor="bankroll">Bankroll (USD)
                  <input id="bankroll" type="number" min="0" step="any" value={bankrollUsd > 0 ? bankrollUsd : ""} aria-describedby="bankroll-help" aria-invalid={bankrollUsd <= 0} onChange={(event) => { const value = Number(event.target.value); const safeValue = Number.isFinite(value) && value > 0 ? value : 0; setBankrollUsd(safeValue); setSellSizeUsd(safeValue * chipPct / 100); writePermalink(mint, safeValue); }} />
                </label>
                <label htmlFor="chip-pct">One chip (% of bankroll)
                  <input id="chip-pct" type="number" min="0" step="any" value={chipPct} onChange={(event) => { const value = Number(event.target.value); setChipPct(value); setSellSizeUsd(bankrollUsd * value / 100); }} />
                </label>
              </div>
              {bankrollUsd <= 0 && <p id="bankroll-help" className="field-help" role="status">Enter a bankroll above $0 to calculate a chip. The suggested position is currently $0.00.</p>}
              <div className="sizing-result">
                <div><span className="metric-label">Suggested position</span><strong>{usd(displayResult.sizing.suggestedUsd)}</strong></div>
                <div><span className="metric-label">One full chip</span><strong>{usd(displayResult.sizing.chipUsd)}</strong></div>
                <div><span className="metric-label">Pool cap</span><strong>{usd(displayResult.sizing.positionCapUsd)}</strong></div>
              </div>
              <p className="cap-explanation">{displayResult.sizing.capReason}</p>
              <details className="method-details">
                <summary>How this is computed</summary>
                <p>The chip is the entered percentage of the bankroll. Go uses one chip; Go small uses the sample scale. The position is limited to the smaller of that amount and the configured share of current pool liquidity. These fixture assumptions are not a recommendation.</p>
              </details>
            </> : <StateMessage state={error ? "error" : "empty"} error={error} emptyText="Enter an available sample mint or connect the check API to see sizing." />}
          </Section>

          <Section id="verdict" title="Verdict" takeaway={displayResult ? `This result reads ${formatVerdict(displayResult.verdict.label)}; it is not trading advice.` : "The verdict appears when a result is available."} sample={sample}>
            {displayResult ? <article className="verdict-card" aria-label="Verdict result">
              <div className="verdict-heading"><div><span className="metric-label">Pool-health read</span><h3>{formatVerdict(displayResult.verdict.label)}</h3></div><span className={`risk-tone ${displayResult.verdict.label === "skip" ? "risk-tone--critical" : displayResult.verdict.label === "wait" || displayResult.verdict.label === "go_small" ? "risk-tone--caution" : "risk-tone--clear"}`}>{formatVerdict(displayResult.verdict.label)}</span></div>
              <p className="verdict-reason">{displayResult.verdict.reason}</p>
              <dl className="verdict-details">
                <div className="verdict-chip"><dt>Suggested chip</dt><dd>{usd(displayResult.verdict.chipSizeUsd)}</dd></div>
                <div className="verdict-exit"><dt>Exit plan</dt><dd>{displayResult.verdict.exitPlan}</dd></div>
              </dl>
              <p className="limitation-line">{LIMITATION}</p>
              <div className="attestation-block">
                <div className="attestation-title-row"><div><span className="metric-label">Record integrity</span><h4>Attestation</h4></div><span className={`attestation-state ${displayResult.verdict.attestation.submitted ? "attestation-state--submitted" : ""}`}>{displayResult.verdict.attestation.submitted ? "Submitted" : "Not submitted"}</span></div>
                <dl className="attestation-list">
                  <div><dt>SHA-256</dt><dd className="mono">{displayResult.verdict.attestation.hash}</dd></div>
                  <div><dt>Signature</dt><dd className="mono">{displayResult.verdict.attestation.signature}</dd></div>
                  <div><dt>Network</dt><dd>{displayResult.verdict.attestation.cluster}</dd></div>
                  <div><dt>Explorer</dt><dd><a href={displayResult.verdict.attestation.explorerUrl} target="_blank" rel="noreferrer">Open Solana Explorer</a></dd></div>
                </dl>
                <details className="payload-details">
                  <summary>View attested payload</summary>
                  <pre className="payload-json">{JSON.stringify(displayResult.verdict.attestation.payload, null, 2)}</pre>
                </details>
                <div className="verify-row">
                  <button className="verify-button" type="button" onClick={() => void verifyAttestation()} disabled={verification.status === "checking"}>
                    {verification.status === "checking" ? "Verifying…" : "Verify payload hash"}
                  </button>
                  <p className="verify-explainer">Re-hashes this payload in your browser. It does not query Solana or prove transaction inclusion.</p>
                </div>
                {verification.message && <div className={`verification-result verification-result--${verification.status}`} role="status" aria-live="polite">
                  <strong>{verification.status === "match" ? "Hash match" : verification.status === "mismatch" ? "Hash mismatch" : "Verification unavailable"}</strong>
                  <span>{verification.message}</span>
                  {verification.computedHash && <code className="mono">Computed: {verification.computedHash}</code>}
                </div>}
                <p className="field-help">{displayResult.verdict.attestation.submitted ? "Submission status is returned by the data source; hash verification is a separate local check." : "Sample only. No attestation was written on-chain; the displayed signature and explorer link are placeholders."}</p>
              </div>
              <div className="swap-placeholder" aria-disabled="true"><span>Jupiter swap</span><span>Unavailable for the example mint</span></div>
            </article> : <StateMessage state={error ? "error" : "empty"} error={error} emptyText="No verdict is available for this mint." />}
          </Section>

          <div className="freshness-note">{displayResult ? `Data as of ${displayResult.dataAsOf}.` : "No result loaded."} Numbers and statuses describe the displayed data source only.</div>

          <footer className="site-footer">
            <p>Market data attribution: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">CoinGecko API</a>.</p>
            <p>Call source: <a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset</a>, CC0.</p>
            <p>Pool-health reads, not advice; the replay is a simulation.</p>
          </footer>
        </main>
    </div>
  );
}
