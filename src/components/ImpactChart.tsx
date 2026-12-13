import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CheckResult } from "../types";

type Props = { result: CheckResult; sellSizeUsd: number; impactPct: number };
const usd = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const compactUsd = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const pct = (value: number) => `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}%`;

export default function ImpactChart({ result, sellSizeUsd, impactPct }: Props) {
  const thresholds = result.sellability.impactThresholds;
  const points = result.sellability.impactCurve;
  const firstBand = thresholds[0]?.valuePct ?? 0;
  const secondBand = thresholds[1]?.valuePct ?? firstBand;
  const maxImpact = Math.max(0, ...points.map((point) => point.impactPct), ...thresholds.map((threshold) => threshold.valuePct));
  const yCeiling = Math.max(10, Math.ceil(maxImpact / 10) * 10);
  const yTicks = Array.from({ length: Math.floor(yCeiling / 10) + 1 }, (_, index) => index * 10);
  const crossingFirst = points.find((point) => point.impactPct >= firstBand);
  const crossingSecond = points.find((point) => point.impactPct >= secondBand);
  const summary = `At ${usd(sellSizeUsd)}, the sample execution shortfall is ${pct(impactPct)}. The first sample point at or above ${pct(firstBand)} is ${crossingFirst ? usd(crossingFirst.sellSizeUsd) : "outside the sample range"}; the first sample point at or above ${pct(secondBand)} is ${crossingSecond ? usd(crossingSecond.sellSizeUsd) : "outside the sample range"}.`;
  const chartContext = `Sample size: ${points.length} sell-size points. Window: ${result.sellability.quoteAsOf}. Assumption: impact is estimated from current pool liquidity; no historical liquidity is available.`;

  return (
    <figure className="impact-figure">
      <h3>Impact rises as the sell size grows</h3>
      <p className="chart-subtitle">Y-axis: estimated execution shortfall (%). X-axis: sell size (USD, log scale).</p>
      <div className="chart-frame" role="img" aria-label={`Estimated price impact chart. Horizontal axis is sell size in US dollars on a logarithmic scale. Vertical axis is price impact in percent. ${summary}`}>
        <ResponsiveContainer width="100%" height={270}>
          <ComposedChart data={points} margin={{ top: 12, right: 18, bottom: 18, left: 4 }}>
            <CartesianGrid vertical={false} stroke="#eee5dc" />
            <XAxis dataKey="sellSizeUsd" type="number" scale="log" domain={["dataMin", "dataMax"]} tickFormatter={(value: number) => compactUsd(value)} tick={{ fill: "#6b605b", fontSize: 11 }} axisLine={{ stroke: "#d7cbc2" }} tickLine={{ stroke: "#d7cbc2" }} allowDataOverflow />
            <YAxis type="number" domain={[0, yCeiling]} ticks={yTicks} tickFormatter={(value: number) => `${value}%`} tick={{ fill: "#6b605b", fontSize: 11 }} axisLine={false} tickLine={false} width={56} />
            <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, "Execution shortfall"]} labelFormatter={(value) => `Sell size: ${usd(Number(value))}`} contentStyle={{ border: "1px solid #e7ded8", borderRadius: 2, background: "#ffffff", fontSize: 12 }} />
            {thresholds.map((threshold) => {
              const color = threshold.valuePct >= 10 ? "#a6221b" : "#725500";
              return <ReferenceLine key={threshold.label} y={threshold.valuePct} stroke={color} strokeDasharray="4 4" label={{ value: `${pct(threshold.valuePct)} · ${threshold.label.replace(/^\d+%\s*/, "")}`, position: "insideTopRight", fill: color, fontSize: 10 }} />;
            })}
            <ReferenceLine x={sellSizeUsd} stroke="#b3261e" strokeDasharray="3 3" label={{ value: "Selected size", position: "insideTopLeft", fill: "#941f18", fontSize: 10 }} />
            <Line type="monotone" dataKey="impactPct" name="Execution shortfall" stroke="#b3261e" strokeWidth={2} dot={{ r: 3, fill: "#b3261e" }} activeDot={{ r: 4, fill: "#941f18" }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="chart-summary">{summary} {chartContext}</figcaption>
      <details className="chart-values">
        <summary>Text table of chart values</summary>
        <div className="table-scroll">
          <table>
            <caption>Fixture sell size and estimated execution shortfall</caption>
            <thead><tr><th scope="col">Sell size (USD)</th><th scope="col">Estimated execution shortfall</th></tr></thead>
            <tbody>{points.map((point) => <tr key={point.sellSizeUsd}><td>{usd(point.sellSizeUsd)}</td><td>{pct(point.impactPct)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
