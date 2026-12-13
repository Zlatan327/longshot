import { useId, type CSSProperties } from "react";
import type { Replay, ReplayScatterPoint } from "../types";

type SeriesStyle = CSSProperties & { "--bar-top": string; "--bar-height": string };

const SCALE_MIN = 0.5;
const SCALE_MAX = 30;
const PLOT_HEIGHT = 156;
const yFor = (multiple: number) => {
  const clamped = Math.max(SCALE_MIN, Math.min(SCALE_MAX, multiple));
  return ((Math.log(SCALE_MAX) - Math.log(clamped)) / (Math.log(SCALE_MAX) - Math.log(SCALE_MIN))) * PLOT_HEIGHT;
};
const formatMultiple = (value: number) => `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}×`;

function barStyle(value: number): SeriesStyle {
  const baseline = yFor(1);
  const target = yFor(value);
  return {
    "--bar-top": `${Math.min(target, baseline)}px`,
    "--bar-height": `${Math.max(1, Math.abs(baseline - target))}px`,
  };
}

export function CallSkyline({ data, sample = true }: { data: Replay; sample?: boolean }) {
  const titleId = useId();
  const points = data.scatter;
  const caption = `${points.length} calls shown · ${data.windowStart.slice(0, 10)} to ${data.windowEnd.slice(0, 10)} · ${data.delayMinutes}-minute delay · ${data.frictionPct}% assumed friction. Replay is a simulation.`;
  const summary = points.map((point, index) => `Call ${index + 1}: published peak ${formatMultiple(point.publishedMultiple)}, follower-realistic ${formatMultiple(point.followerRealisticMultiple)}, grade ${point.grade ? point.grade : "no data"}, ${point.outcome}.`).join(" ");

  return (
    <figure className="call-skyline" aria-labelledby={titleId}>
      <div className="skyline-heading">
        <h2 id={titleId}>Call skyline</h2>
        {sample && <span className="sample-badge">SAMPLE</span>}
      </div>
      <div className="skyline-legend" aria-hidden="true">
        <span><i className="legend-mark legend-mark--published" />Published peak</span>
        <span><i className="legend-mark legend-mark--follower" />Follower-realistic</span>
      </div>
      <div className="skyline-plot-wrap">
        <div className="skyline-y-label">Multiple (×, log scale)</div>
        <div className="skyline-y-ticks" aria-hidden="true"><span>30×</span><span>10×</span><span>5×</span><span>2×</span><span>1×</span><span>0.5×</span></div>
        <div className="skyline-plot" role="img" aria-label={`Published peak and follower-realistic multiples for ${points.length} sample calls. Logarithmic scale from 0.5 to 30 times. ${summary}`}>
          <div className="skyline-guides" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
          <div className="skyline-groups" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.max(points.length, 1)}, minmax(0, 1fr))` }}>
            {points.map((point: ReplayScatterPoint, index) => (
              <div className="skyline-group" key={point.callId} title={`Call ${index + 1}: ${formatMultiple(point.publishedMultiple)} published; ${formatMultiple(point.followerRealisticMultiple)} follower-realistic`}>
                <span className="skyline-bar skyline-bar--published" style={barStyle(point.publishedMultiple)} />
                <span className="skyline-bar skyline-bar--follower" style={barStyle(point.followerRealisticMultiple)} />
                {(point.publishedMultiple > SCALE_MAX || point.followerRealisticMultiple > SCALE_MAX) && <span className="skyline-overflow" aria-label="Above 30×">above 30×</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="skyline-x-label">Calls in the sample · ordered as received</div>
      </div>
      <figcaption className="skyline-caption">{caption}</figcaption>
      <p className="skyline-accessible-summary">{summary}</p>
      <details className="skyline-values">
        <summary>Read chart values</summary>
        <div className="table-scroll">
          <table>
            <caption>Replay fixture — published and follower-realistic multiples</caption>
            <thead><tr><th scope="col">Call</th><th scope="col">Published peak (×)</th><th scope="col">Follower-realistic (×)</th><th scope="col">Grade</th><th scope="col">Replay status</th></tr></thead>
            <tbody>{points.map((point, index) => <tr key={point.callId}><th scope="row">{index + 1}</th><td>{formatMultiple(point.publishedMultiple)}</td><td>{formatMultiple(point.followerRealisticMultiple)}</td><td>{point.grade ?? "no data"}</td><td>{point.outcome}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
