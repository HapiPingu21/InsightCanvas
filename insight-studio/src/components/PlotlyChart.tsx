"use client";
import { useEffect, useRef } from "react";
import type { Data, Layout } from "plotly.js";
export default function PlotlyChart({ data, layout }: { data: Data[]; layout: Partial<Layout> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { let active = true; let plot: typeof import("plotly.js-dist-min").default | undefined; (async () => { const mod = await import("plotly.js-dist-min"); if (!active || !ref.current) return; plot = mod.default; await plot.react(ref.current, data, { paper_bgcolor:"rgba(0,0,0,0)", plot_bgcolor:"rgba(0,0,0,0)", margin:{l:35,r:10,t:10,b:28}, font:{family:"Arial",size:10,color:"#9694a0"}, ...layout }, {displayModeBar:false,responsive:true}); })(); return () => {active=false; if (ref.current && plot) plot.purge(ref.current);}; }, [data, layout]);
  return <div className="plotly-chart" ref={ref} />;
}
