const METHOD_DEFAULTS = [
  ["Follower delay", "5 minutes", "The follower entry price is taken at the call time plus this delay."],
  ["One chip", "5% of bankroll", "The percentage can be adjusted by the user."],
  ["Pool-liquidity cap", "2.5%", "Position size is capped at this share of current pool liquidity."],
  ["Replay window", "Last 14 days ending 11 December", "The window leaves a full observation horizon for every call."],
  ["Replay horizon", "24 hours", "The replay compares outcomes over this interval after entry."],
  ["Round-trip friction", "3% per play", "A replay assumption covering roughly 1% fee plus other modeled friction; not an observed fee."],
  ["Starting bankroll", "$1,000 each", "Both replay strategies start from the same amount."],
  ["Baseline position", "10% of starting bankroll", "Trader A buys a fixed share on every included call."],
  ["Trader B stop", "30% below entry", "The stop fills at the lower of its trigger or the next minute candle’s open."],
  ["Take principal", "At 2×", "Trader B removes the initial stake after the price doubles."],
];

export default function Method() {
  return (
    <main id="main-content" className="method-main">
      <div className="method-reading-column">
        <header className="page-heading method-page-heading">
          <p className="eyebrow">METHOD</p>
          <h1>How Longshot reads a call</h1>
          <p className="intro-copy">A plain account of the inputs, rules and limits behind the pool-health read and the replay.</p>
        </header>

        <section className="home-section method-section" aria-labelledby="impact-title">
          <div className="section-heading-row"><h2 id="impact-title">Execution shortfall</h2></div>
          <p className="section-takeaway">Execution shortfall is the share of mid-price value lost on the sale, not the post-trade price move.</p>
          <div className="formula-block"><code>R<sub>q</sub> ≈ pool liquidity (USD) ÷ 2, for a simple two-sided pool</code><code>Shortfall ≈ V ÷ (R<sub>q</sub> + V) + f</code><code>f ≈ 1% fee assumption</code></div>
          <p>Here, <code>V</code> is the sell value, <code>R<sub>q</sub></code> is the effective quote reserve and <code>f</code> is an assumed fee of about 1%, not a measured token fee. A real check should use today’s Jupiter sell quote when available; the fixture curve is an estimate, not a quote.</p>
          <p>Tokens still on the pump.fun curve use the curve’s virtual quote reserves. PumpSwap pools price against effective quote reserves. The half-liquidity shortcut is only a simple-pool approximation.</p>
          <p>The approximation is weak for concentrated-liquidity pools and bonding curves. CoinGecko OHLCV gives price and volume, not historical reserves, so past slippage cannot be reconstructed. Current liquidity is not historical liquidity.</p>
        </section>

        <section className="home-section method-section" aria-labelledby="sizing-title">
          <div className="section-heading-row"><h2 id="sizing-title">Position sizing</h2></div>
          <p className="section-takeaway">The suggested position is the smaller of the graded chip and the pool cap.</p>
          <div className="formula-block"><code>One chip = bankroll × chip percentage</code><code>Position cap = pool liquidity × 2.5%</code><code>Suggested size = min(graded chip, position cap)</code></div>
          <p>A Go uses one chip. Go small uses half a chip for one soft flag and a quarter chip for two or more. A Skip is a hard-failure reading; sizing does not remove the chance of losing the full position. Exits are not guaranteed to fill.</p>
        </section>

        <section className="home-section method-section" aria-labelledby="verdict-title">
          <div className="section-heading-row"><h2 id="verdict-title">Verdict rules</h2></div>
          <p className="section-takeaway">A verdict combines hard failures, soft flags and timing signals; it does not certify a token.</p>
          <dl className="method-rules">
            <div><dt>Skip</dt><dd>Mint authority or freeze authority; blocked Token-2022 extensions (transfer hook, permanent delegate, non-transferable, or frozen default account state); transfer fee above 1%; and, for live checks only, liquidity below $5,000, no sell route, or sell impact above 10%.</dd></div>
            <div><dt>Go small</dt><dd>Live only: top-10 holders above 30%, 24-hour volume over 20× liquidity, or execution shortfall from 5% through 10%.</dd></div>
            <div><dt>Wait</dt><dd>For Replay only: pool under 30 minutes old, buys under 55% of 15-minute volume, or fewer than 30 trades. Live checks use their separate Skip/Go-small rules.</dd></div>
            <div><dt>Go</dt><dd>Live only: no listed live Skip condition or Go-small flag is present. This is a pool-health read, not a safety certificate. Replay verdicts are Go, Wait, or Skip only.</dd></div>
          </dl>
          <p className="limitation-line">Doesn't detect linked-wallet clusters, dev selling, paid promotion or MEV. A Go is a pool-health read, not a safety certificate.</p>
        </section>

        <section className="home-section method-section" aria-labelledby="replay-title">
          <div className="section-heading-row"><h2 id="replay-title">Replay assumptions</h2></div>
          <p className="section-takeaway">Replay is a simulation of two strategies, not a record of anyone’s actual fills.</p>
          <ul className="method-bullets">
            <li>Calls come from the CC0 SmugCalls file. Include calls with a CoinGecko pool and minute candles at the delayed entry time.</li>
            <li>Both traders begin with the same bankroll and enter after the same delay.</li>
            <li>Trader A buys a fixed share of the starting bankroll on every included call and holds to the horizon.</li>
            <li>Replay verdicts are assigned after the fact using fixed thresholds locked before outcomes are examined: Go, Wait, or Skip only. There is no threshold tuning against the observed outcomes.</li>
            <li>The thresholds and rule code remain frozen through the 24-hour test horizon; no tuning is allowed during that outcome window.</li>
            <li>Trader B follows that verdict, removes principal at the take-profit level and exits on the stated stop rule. No rollover option is exposed.</li>
            <li>Trader B uses only inputs available at the call time. Current liquidity, current top holders and today’s quote are excluded from historical decisions to avoid looking ahead.</li>
            <li>Assumed friction is applied per play. A stop may fill below its trigger when the next minute candle opens lower. “Plays survived” ends when the bankroll falls below a quarter of its starting amount.</li>
          </ul>
          <div className="table-scroll"><table className="defaults-table stack-table"><caption>Initial defaults from the product specification</caption><thead><tr><th scope="col">Input</th><th scope="col">Default</th><th scope="col">Meaning</th></tr></thead><tbody>{METHOD_DEFAULTS.map(([label, value, meaning]) => <tr key={label}><th scope="row">{label}</th><td data-label="Default">{value}</td><td data-label="Meaning">{meaning}</td></tr>)}</tbody></table></div>
        </section>

        <section className="home-section method-section" aria-labelledby="limits-title">
          <div className="section-heading-row"><h2 id="limits-title">Limits</h2></div>
          <p className="section-takeaway">The data describes what sources observed, not what every trader could execute.</p>
          <ul className="method-bullets">
            <li>Peak candle prices can overstate what a person could sell at.</li>
            <li>Historical liquidity and past slippage are incomplete, so past execution cost is not rebuilt from current reserves.</li>
            <li>A sell quote checks a current route; it is not a full sell simulation and cannot guarantee a future fill.</li>
            <li>Linked-wallet clusters, dev selling, paid promotion, sandwiching and MEV are not detected.</li>
            <li>The public call dataset’s published peak and Longshot’s follower-realistic price path use different inputs; they should not be mixed into one return ratio.</li>
          </ul>
        </section>

        <footer className="site-footer method-footer">
          <p>Market data attribution: <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">CoinGecko API</a>.</p>
          <p>Call source: <a href="https://smugcalls.com/data.html" target="_blank" rel="noreferrer">SmugCalls dataset</a>, released under CC0.</p>
          <p>Pool-health reads, not advice; the replay is a simulation.</p>
        </footer>
      </div>
    </main>
  );
}
