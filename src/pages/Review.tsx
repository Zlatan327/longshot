import { useState } from "react";
import { SAMPLE_REVIEWS } from "../data/reviewFixtures";
import type { ReviewResult, VerdictLabel } from "../types";

const verdictText: Record<VerdictLabel, string> = { go: "Go", go_small: "Go small", wait: "Wait", skip: "Skip" };
const fmt = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}×`;
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function Review() {
  const [selectedId, setSelectedId] = useState(SAMPLE_REVIEWS[0].callId);
  const selected: ReviewResult = SAMPLE_REVIEWS.find((row) => row.callId === selectedId) ?? SAMPLE_REVIEWS[0];
  return (
    <main id="main-content" className="method-main review-main">
      <div className="method-reading-column">
        <header className="page-heading method-page-heading">
          <p className="eyebrow">REVIEW</p><h1>One call, viewed in time</h1>
          <p className="intro-copy">Inspect the call-time context, delayed entry and subsequent path without treating a published peak as an executable return.</p>
        </header>
        <div className="sample-banner" role="status"><strong>SAMPLE DATA</strong><span>These example records are fixtures, not real call reviews.</span></div>
        <section className="home-section" aria-labelledby="review-select-title">
          <div className="section-heading-row"><h2 id="review-select-title">Sample calls</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">Choose a fixture to inspect its stated entry delay, price path and replay inclusion reason.</p>
          <div className="review-call-list" role="group" aria-label="Choose a sample call">
            {SAMPLE_REVIEWS.map((row, index) => <button key={row.callId} type="button" className={`review-call-button${selected.callId === row.callId ? " review-call-button--active" : ""}`} aria-pressed={selected.callId === row.callId} onClick={() => setSelectedId(row.callId)}>
              <span>Fixture {String(index + 1).padStart(2, "0")}</span><strong>{verdictText[row.verdict.label]}</strong><small>{row.includedInReplay ? "Included in sample replay" : "Excluded from sample replay"}</small>
            </button>)}
          </div>
        </section>
        <section className="home-section" aria-labelledby="review-context-title">
          <div className="section-heading-row"><h2 id="review-context-title">Call-time context</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">Inspect the selected call's context, entry delay and recorded price path.</p>
          <dl className="review-facts">
            <div><dt>Call ID</dt><dd className="mono">{selected.callId}</dd></div>
            <div><dt>Mint placeholder</dt><dd className="mono">{selected.mint}</dd></div>
            <div><dt>Call time</dt><dd>{new Date(selected.callTime).toLocaleString("en-US", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC</dd></div>
            <div><dt>Market cap at call</dt><dd>{usd(selected.marketCapAtCallUsd)}</dd></div>
            <div><dt>Entry delay</dt><dd>{selected.delayMinutes} minutes</dd></div>
            <div><dt>Published peak</dt><dd>{fmt(selected.publishedPeakMultiple)}</dd></div>
            <div><dt>Peak after delayed entry</dt><dd>{fmt(selected.delayedEntryPeakMultiple)}</dd></div>
            <div><dt>Held-to-horizon multiple</dt><dd>{fmt(selected.heldToNowMultiple)}</dd></div>
          </dl>
          <div className="review-verdict"><span className="metric-label">Verdict — {verdictText[selected.verdict.label]}</span><p>{selected.verdict.reason}</p></div>
          <h3 className="review-subhead">Sample price path</h3>
          <div className="table-scroll"><table className="review-path-table"><caption>Minutes after call; minute 5 marks the delayed entry</caption><thead><tr><th scope="col">Minute from call</th><th scope="col">Price (USD)</th><th scope="col">Multiple vs call</th></tr></thead><tbody>{selected.pricePath.map((point) => <tr key={point.minute}><th scope="row">{point.minute}</th><td>{point.priceUsd.toFixed(4)}</td><td>{fmt(point.priceUsd / (selected.pricePath[0]?.priceUsd || 1))}</td></tr>)}</tbody></table></div>
          <p className="review-inclusion"><strong>{selected.includedInReplay ? "Included in the sample replay." : "Excluded from the sample replay."}</strong> {selected.exclusionReason ?? "This status belongs to the sample record and is not a computed historical filter result."}</p>
        </section>
        <footer className="site-footer"><p>Call source attribution: <a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset</a>, CC0. The records displayed here are fixtures, not rows from the dataset.</p><p>Pool-health reads, not advice; the replay is a simulation.</p></footer>
      </div>
    </main>
  );
}
