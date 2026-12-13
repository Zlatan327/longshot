import { CallSkyline } from "../components/CallSkyline";
import { SAMPLE_REPLAY } from "../data/replayFixtures";

const usd = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export default function ReplayPage() {
  const replay = SAMPLE_REPLAY;
  const tiles = replay.tiles;
  return (
    <main id="main-content" className="method-main replay-main">
      <div className="method-reading-column">
        <header className="page-heading method-page-heading">
          <p className="eyebrow">REPLAY</p><h1>Replay the call, with costs and delay</h1>
          <p className="intro-copy">Compare a fixed-size hold with a rules-based entry and exit across a sample window.</p>
        </header>
        <div className="sample-banner" role="status"><strong>SAMPLE DATA</strong><span>These values are fixtures, not a factual backtest or observed trading performance.</span></div>
        <section className="home-section" aria-labelledby="replay-sample-title">
          <div className="section-heading-row"><h2 id="replay-sample-title">Sample window</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">The settings describe this sample window; they are not outcomes from executed trades.</p>
          <dl className="review-facts">
            <div><dt>Window</dt><dd>{replay.windowStart.slice(0, 10)} to {replay.windowEnd.slice(0, 10)}</dd></div>
            <div><dt>Fixture points</dt><dd>{replay.sampleSize}</dd></div>
            <div><dt>Entry delay</dt><dd>{replay.delayMinutes} minutes</dd></div>
            <div><dt>Observation horizon</dt><dd>{replay.horizonHours} hours</dd></div>
            <div><dt>Round-trip friction</dt><dd>{replay.frictionPct}% assumed</dd></div>
            <div><dt>Starting balance</dt><dd>{usd(replay.initialBankrollUsd)} per strategy</dd></div>
            <div><dt>Trader A fixed stake</dt><dd>{replay.traderAFixedStakePct}% of starting balance</dd></div>
            <div><dt>Trader B stop</dt><dd>{replay.traderBStopLossPct}% below entry</dd></div>
            <div><dt>Trader B principal taken</dt><dd>At {replay.traderBTakePrincipalMultiple}×</dd></div>
          </dl>
        </section>
        <section className="home-section" aria-labelledby="replay-skyline-title">
          <div className="section-heading-row"><h2 id="replay-skyline-title">Call outcomes</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">The plotted multiples are sample values, not returns from executed trades.</p>
          <CallSkyline data={replay} sample />
        </section>
        <section className="home-section" aria-labelledby="replay-report-title">
          <div className="section-heading-row"><h2 id="replay-report-title">Replay report fields</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">The report includes balances, drawdown, survival, eligibility and calls missed for lack of cash.</p>
          <dl className="review-facts replay-metrics">
            <div><dt>Trader A ending balance</dt><dd>{usd(tiles.traderAFinalBalanceUsd)}</dd></div>
            <div><dt>Trader B ending balance</dt><dd>{usd(tiles.traderBFinalBalanceUsd)}</dd></div>
            <div><dt>Trader A max drawdown</dt><dd>{tiles.traderAMaxDrawdownPct}%</dd></div>
            <div><dt>Trader B max drawdown</dt><dd>{tiles.traderBMaxDrawdownPct}%</dd></div>
            <div><dt>Calls included</dt><dd>{tiles.callsIncluded}</dd></div>
            <div><dt>Calls excluded</dt><dd>{tiles.callsExcluded}</dd></div>
            <div><dt>Trader A plays survived</dt><dd>{tiles.traderAPlaysSurvived}</dd></div>
            <div><dt>Trader B plays survived</dt><dd>{tiles.traderBPlaysSurvived}</dd></div>
            <div><dt>Trader A missed for lack of cash</dt><dd>{tiles.traderAMissedForLackOfCash}</dd></div>
            <div><dt>Trader B missed for lack of cash</dt><dd>{tiles.traderBMissedForLackOfCash}</dd></div>
          </dl>
          <p className="field-help">Trader B uses Go, Wait or Skip verdicts assigned after the fact. Thresholds are locked before outcomes are reviewed.</p>
        </section>
        <footer className="site-footer"><p>Call source: <a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset</a>, CC0. This sample uses fixture values rather than live dataset rows.</p><p>Pool-health reads, not advice; the replay is a simulation.</p></footer>
      </div>
    </main>
  );
}
