import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CheckResult } from "../types";

const ImpactChart = lazy(() => import("./ImpactChart"));
type Props = { result: CheckResult; sellSizeUsd: number; impactPct: number };

export function DeferredImpactChart(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "180px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="deferred-chart">
      {visible
        ? <Suspense fallback={<div className="chart-deferred-placeholder" role="status">Loading impact chart…</div>}><ImpactChart {...props} /></Suspense>
        : <div className="chart-deferred-placeholder" role="status">Impact chart loads when it enters view.</div>}
    </div>
  );
}
