import { useState, type FormEvent } from "react";
import { CallSkyline } from "../components/CallSkyline";
import { SAMPLE_REPLAY } from "../data/replayFixtures";
import { EXAMPLE_MINT } from "../data/fixtures";

const COVERAGE = [
  ["Mint or freeze authority", "Yes", "Reads the mint and freeze authority fields."],
  ["Honeypot / unable to sell", "Mostly", "Checks a Jupiter sell quote at chip size; no route or high impact is a Skip, not a true sell simulation."],
  ["Token-2022 extensions", "Mostly", "Reads transfer-hook, permanent-delegate and fee flags."],
  ["Thin liquidity", "Yes", "Applies a liquidity floor and sell-impact check."],
  ["Concentrated supply", "Partly", "Top-holder concentration is a signal; linked-wallet clusters are not visible."],
  ["Wash-traded volume", "Partly", "Volume-to-liquidity is a heuristic, not proof."],
  ["Brand-new pool", "Yes", "A young pool can produce a Wait read."],
  ["Liquidity pulled after entry", "Partly", "A later re-check cannot beat a fast rug."],
  ["Copycat tokens", "Partly", "Name and symbol collisions are a limited signal."],
  ["Fake swap links", "Yes", "Only the official Jupiter domain is linked."],
  ["Dev selling, paid promotion, sandwiching and MEV", "No", "These need wallet-level tracking or MEV modeling."],
];

function goToCheck(mint: string) {
  const query = new URLSearchParams({ mint: mint.trim() });
  window.location.assign(`/check?${query.toString()}`);
}

export default function Home() {
  const [mint, setMint] = useState("");
  const [message, setMessage] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mint.trim()) {
      setMessage("Paste a token mint or choose the example first.");
      return;
    }
    goToCheck(mint);
  }
  function tryExample() {
    setMint(EXAMPLE_MINT);
    setMessage("Example loaded. It is a placeholder, not a real token mint.");
  }

  return (
    <main id="main-content" className="home-main">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-kicker"><span>POOL-HEALTH CHECK FOR SOLANA CALLS</span><span className="kicker-rule" /></div>
        <div className="blueprint-frame">
          <div className="blueprint-hatch" aria-hidden="true" />
          <div className="blueprint-core">
            <span className="frame-handle frame-handle--tl" aria-hidden="true" />
            <span className="frame-handle frame-handle--tr" aria-hidden="true" />
            <span className="frame-handle frame-handle--bl" aria-hidden="true" />
            <span className="frame-handle frame-handle--br" aria-hidden="true" />
            <div className="hero-copy">
              <p className="hero-index">A read-only tool for the moment before a call becomes a position.</p>
              <h1 id="hero-title">Check the call before you size the bet.</h1>
              <p className="hero-subline">Paste a Solana token. See whether you can get out, how much to put in, and when to leave.</p>
              <form className="hero-form" onSubmit={submit}>
                <label htmlFor="home-mint">Token mint</label>
                <div className="hero-input-row">
                  <input id="home-mint" value={mint} onChange={(event) => { setMint(event.target.value); setMessage(""); }} placeholder="Paste a Solana token mint" autoComplete="off" spellCheck={false} aria-describedby="hero-input-help" />
                  <button type="submit" className="primary-button">Check token</button>
                </div>
                <div className="hero-form-foot">
                  <button type="button" className="text-button" onClick={tryExample}>Try an example</button>
                  <span id="hero-input-help" className="field-help">The example is a placeholder, not a real mint.</span>
                </div>
                {message && <p className="hero-form-message" role="status">{message}</p>}
              </form>
              <p className="hero-assurance">Read-only <span>·</span> No wallet connect <span>·</span> No account</p>
            </div>
            <div className="hero-skyline-band">
              <CallSkyline data={SAMPLE_REPLAY} sample />
            </div>
          </div>
          <div className="blueprint-hatch" aria-hidden="true" />
        </div>
      </section>

      <div className="home-reading-column">
        <section className="home-section how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="section-heading-row"><h2 id="how-title">How it works</h2></div>
          <p className="section-takeaway">Four quick steps, from a call to an exit plan.</p>
          <ol className="steps-list">
            <li><span className="step-number">01</span><strong>Paste</strong><span>Bring the Solana token mint from a call.</span></li>
            <li><span className="step-number">02</span><strong>Check</strong><span>Read pool-health flags and a current sell quote.</span></li>
            <li><span className="step-number">03</span><strong>Size</strong><span>Set a bankroll and see a capped chip size.</span></li>
            <li><span className="step-number">04</span><strong>Leave</strong><span>Review the exit plan before deciding what to do.</span></li>
          </ol>
        </section>

        <section className="home-section evidence-section" id="evidence" aria-labelledby="evidence-title">
          <div className="section-heading-row"><h2 id="evidence-title">The evidence</h2><span className="section-sample-tag">Sample</span></div>
          <p className="section-takeaway">Published peaks and follower-realistic returns are different views of the same calls.</p>
          <div className="evidence-skyline"><CallSkyline data={SAMPLE_REPLAY} sample /></div>
          <div className="evidence-copy">
            <p>Each point compares a call’s published peak with a follower-realistic multiple.</p>
            <p>Follower-realistic return starts after the configured delay and uses CoinGecko prices.</p>
            <p>A peak records a price reached, not a price every trader could sell.</p>
          </div>
          <a className="text-link" href="/replay">Explore Replay <span aria-hidden="true">→</span></a>
        </section>

        <section className="home-section coverage-section" id="coverage" aria-labelledby="coverage-title">
          <div className="section-heading-row"><h2 id="coverage-title">What it checks—and what it can’t</h2></div>
          <p className="section-takeaway">Longshot reads pool health. It is not a scam detector, and a Go is not a safety certificate.</p>
          <div className="table-scroll">
            <table className="coverage-table stack-table">
              <caption>Coverage and known limits</caption>
              <thead><tr><th scope="col">Signal</th><th scope="col">Coverage</th><th scope="col">What that means</th></tr></thead>
              <tbody>{COVERAGE.map(([signal, status, note]) => <tr key={signal}><th scope="row">{signal}</th><td data-label="Coverage">{status}</td><td data-label="What that means">{note}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="home-section sources-section" id="sources" aria-labelledby="sources-title">
          <div className="section-heading-row"><h2 id="sources-title">Where the data comes from</h2></div>
          <p className="section-takeaway">Each source has a specific job; the sample skyline above is a fixture, not a live result.</p>
          <ul className="source-list">
            <li><a href="https://docs.coingecko.com/reference/introduction" target="_blank" rel="noreferrer">CoinGecko API</a><span>Pool data, minute candles and token information.</span></li>
            <li><a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset (CC0)</a><span>Public call record with entry and post-call peak fields.</span></li>
            <li><a href="https://dev.jup.ag/docs/swap/v1/get-quote" target="_blank" rel="noreferrer">Jupiter quotes</a><span>Current sell-route and quote check.</span></li>
            <li><a href="https://spl.solana.com/memo" target="_blank" rel="noreferrer">Solana Memo program</a><span>Memo instructions can record a verdict hash when an attestation service is connected.</span></li>
          </ul>
        </section>

        <section className="home-section faq-section" id="faq" aria-labelledby="faq-title">
          <div className="section-heading-row"><h2 id="faq-title">FAQ</h2></div>
          <p className="section-takeaway">Short answers about what the read means and what it does not.</p>
          <div className="faq-list">
            <details><summary>Is this advice?</summary><p>No. Longshot provides pool-health reads, not advice. A Go is not a safety certificate, and exits are not guaranteed to fill.</p></details>
            <details><summary>Does it need my wallet?</summary><p>No. It is read-only. There is no wallet connection, account or transaction signing.</p></details>
            <details><summary>What does Go mean?</summary><p>Go means the listed checks pass without a flagged condition. It does not rule out linked-wallet clusters, dev selling, paid promotion or MEV.</p></details>
            <details><summary>How is it computed?</summary><p>Current sell impact is estimated from pool liquidity; position size is capped against that liquidity. Replay uses delayed CoinGecko prices and explicit simulation assumptions. <a href="/method">Read the Method page</a>.</p></details>
          </div>
        </section>
        <footer className="site-footer home-footer">
          <p>Market data attribution: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">CoinGecko API</a>.</p>
          <p>Call source: <a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset</a>, released under CC0.</p>
          <p>Pool-health reads, not advice; the replay is a simulation.</p>
        </footer>
      </div>
    </main>
  );
}
