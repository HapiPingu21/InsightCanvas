"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import PlotlyChart from "@/components/PlotlyChart";

type Sale = { month: string; revenue: number; orders: number; channel: string; region: string };

const demoSales: Sale[] = [
  { month: "Jan", revenue: 48200, orders: 642, channel: "Direct", region: "DACH" },
  { month: "Feb", revenue: 51600, orders: 684, channel: "Direct", region: "DACH" },
  { month: "Mar", revenue: 49300, orders: 651, channel: "Partner", region: "DACH" },
  { month: "Apr", revenue: 57800, orders: 738, channel: "Direct", region: "UK" },
  { month: "May", revenue: 61200, orders: 767, channel: "Partner", region: "DACH" },
  { month: "Jun", revenue: 67700, orders: 829, channel: "Direct", region: "UK" },
  { month: "Jul", revenue: 64500, orders: 796, channel: "Partner", region: "DACH" },
  { month: "Aug", revenue: 70300, orders: 864, channel: "Direct", region: "UK" },
  { month: "Sep", revenue: 75800, orders: 918, channel: "Direct", region: "DACH" },
  { month: "Oct", revenue: 73200, orders: 881, channel: "Partner", region: "UK" },
  { month: "Nov", revenue: 82400, orders: 987, channel: "Direct", region: "DACH" },
  { month: "Dec", revenue: 94800, orders: 1124, channel: "Partner", region: "UK" },
];

const euro = new Intl.NumberFormat("en-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    spark: <path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Zm7 13 .8 3.2L23 19l-3.2.8L19 23l-.8-3.2L15 19l3.2-.8L19 15Z" />,
    upload: <><path d="M12 16V3m0 0L7 8m5-5 5 5" /><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    chart: <><path d="M4 19V5m0 14h16" /><path d="m7 15 4-5 3 2 5-7" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z" />,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function parseCsv(text: string): Sale[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const keys = lines[0].split(",").map((k) => k.trim().toLowerCase());
  const get = (row: string[], names: string[]) => row[keys.findIndex((k) => names.includes(k))] || "";
  return lines.slice(1).map((line) => {
    const row = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
    return { month: get(row, ["month", "date", "period"]) || "Period", revenue: Number(get(row, ["revenue", "sales", "amount"]).replace(/[^0-9.-]/g, "")) || 0, orders: Number(get(row, ["orders", "order_count", "transactions"]).replace(/[^0-9.-]/g, "")) || 0, channel: get(row, ["channel", "source"]) || "Imported", region: get(row, ["region", "market", "country"]) || "All" };
  }).filter((row) => row.revenue || row.orders);
}

export default function Home() {
  const [data, setData] = useState<Sale[]>(demoSales);
  const [datasetName, setDatasetName] = useState("Northstar Commerce · FY25");
  const [channel, setChannel] = useState("All channels");
  const [notice, setNotice] = useState("Demo data loaded");
  const inputRef = useRef<HTMLInputElement>(null);
  const visible = useMemo(() => channel === "All channels" ? data : data.filter((row) => row.channel === channel), [data, channel]);
  const metrics = useMemo(() => {
    const revenue = visible.reduce((sum, row) => sum + row.revenue, 0);
    const orders = visible.reduce((sum, row) => sum + row.orders, 0);
    const firstHalf = visible.slice(0, Math.ceil(visible.length / 2)).reduce((s, x) => s + x.revenue, 0);
    const secondHalf = visible.slice(Math.ceil(visible.length / 2)).reduce((s, x) => s + x.revenue, 0);
    return { revenue, orders, aov: orders ? revenue / orders : 0, growth: firstHalf ? ((secondHalf / firstHalf - 1) * 100) : 0 };
  }, [visible]);
  const maxRevenue = Math.max(...visible.map((row) => row.revenue), 1);
  const maxOrders = Math.max(...visible.map((row) => row.orders), 1);
  const channels = ["All channels", ...Array.from(new Set(data.map((row) => row.channel)))];

  function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(extension || "")) { setNotice("Please upload a CSV or Excel file."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = parseCsv(String(reader.result));
      if (extension !== "csv") { const book = XLSX.read(reader.result, { type: "array" }); const rows = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { header: 1 }) as string[][]; parsed = parseCsv(rows.map((r) => r.join(",")).join("\n")); }
      if (parsed.length) { setData(parsed); setDatasetName(file.name.replace(/\.csv$/i, "")); setChannel("All channels"); setNotice(`${parsed.length} rows analysed successfully`); }
      else setNotice("We could not find revenue or order columns in that CSV.");
    };
    if (extension === "csv") reader.readAsText(file); else reader.readAsArrayBuffer(file);
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="spark" size={17} /></span><span>InsightCanvas</span></div>
      <div className="workspace-pill"><span className="avatar">YS</span><span>Yash&apos;s workspace</span><span className="chevron">⌄</span></div>
      <nav className="nav-links"><button className="active"><Icon name="grid" />Overview</button><button><Icon name="chart" />Dashboards</button><button><Icon name="file" />Reports</button></nav>
      <div className="sidebar-bottom"><div className="usage"><div className="usage-label"><span>Monthly insights</span><b>3 / 10</b></div><div className="meter"><i /></div><small>Free plan</small></div><button className="upgrade"><Icon name="bolt" size={16} />Upgrade plan</button><div className="profile"><span className="avatar navy">YS</span><span><b>Yash S.</b><small>Personal workspace</small></span><span>⋯</span></div></div>
    </aside>

    <section className="content">
      <header className="topbar"><div className="crumb"><span>Projects</span><b>/</b><strong>{datasetName}</strong><span className="status-dot" /></div><div className="top-actions"><button className="icon-button">⌕</button><button className="icon-button">?</button><span className="avatar lilac">YS</span></div></header>
      <div className="page-body">
        <div className="hero-row"><div><p className="eyebrow">LLM-POWERED DATA STORYTELLING</p><h1>Make your data<br /><em>say something.</em></h1><p className="subtitle">Upload a dataset, find what matters, and turn it into a story people can act on.</p></div><div className="hero-actions"><input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" onChange={loadFile} hidden /><button className="secondary" onClick={() => inputRef.current?.click()}><Icon name="upload" size={17} />Import data</button><button className="primary" onClick={() => { setData(demoSales); setDatasetName("Northstar Commerce · FY25"); setChannel("All channels"); setNotice("Demo data restored"); }}>Load demo <Icon name="arrow" size={16} /></button></div></div>
        <div className="notice"><span><Icon name="spark" size={16} /></span><p><b>{notice}.</b> {data.length} records are ready for exploration.</p><button>×</button></div>
        <div className="filter-row"><div><h2>Executive overview</h2><p>A high-level view of your most important metrics.</p></div><label className="select-wrap"><span>Channel</span><select value={channel} onChange={(e) => setChannel(e.target.value)}>{channels.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <section className="metrics-grid"><Metric label="Total revenue" value={euro.format(metrics.revenue)} change={`${metrics.growth >= 0 ? "+" : ""}${metrics.growth.toFixed(1)}%`} good /><Metric label="Orders" value={compact.format(metrics.orders)} change="Across all periods" /><Metric label="Average order value" value={euro.format(metrics.aov)} change="Revenue per order" /><Metric label="Data coverage" value={`${visible.length} periods`} change="Ready to analyse" /></section>
        <section className="dashboard-grid"><article className="card revenue-card"><div className="card-heading"><div><h3>Revenue over time</h3><p>{euro.format(metrics.revenue)} total revenue</p></div><button className="dots">•••</button></div><PlotlyChart data={[{type:"bar",x:visible.map(x=>x.month),y:visible.map(x=>x.revenue),marker:{color:"#9284fa"},hovertemplate:"%{x}<br><b>€%{y:,.0f}</b><extra></extra>"}]} layout={{yaxis:{gridcolor:"#f0eff5",zeroline:false,tickprefix:"€",tickformat:".2s"}}}/><div className="chart-legend"><span><i className="legend-dot" />Revenue · hover to inspect</span><span>Evidence chart</span></div></article>
          <article className="card story-card"><div className="story-top"><span className="insight-icon"><Icon name="spark" size={18} /></span><span className="tag">AI INSIGHT</span></div><h3>Your momentum is<br />building <em>beautifully.</em></h3><p>{visible.length > 1 ? `Revenue climbed from ${euro.format(visible[0].revenue)} to ${euro.format(visible[visible.length - 1].revenue)} across this story.` : "Your dataset is ready for its first narrative."}</p><div className="story-stat"><b>{metrics.growth >= 0 ? "+" : ""}{metrics.growth.toFixed(1)}%</b><span>second-half revenue<br />vs. first half</span></div><button className="story-link" onClick={() => setNotice("Insight refreshed from your current data")}>Explore the story <Icon name="arrow" size={15} /></button></article>
          <article className="card orders-card"><div className="card-heading"><div><h3>Order volume</h3><p>How demand evolved</p></div><span className="mini-badge">{compact.format(metrics.orders)}</span></div><svg className="line-chart" viewBox="0 0 520 170" preserveAspectRatio="none" aria-label="Order trend"> <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#9a8cff" stopOpacity=".28" /><stop offset="1" stopColor="#9a8cff" stopOpacity="0" /></linearGradient></defs><path d={`M 0 150 ${visible.map((row, i) => `L ${(i / Math.max(visible.length - 1, 1)) * 520} ${150 - (row.orders / maxOrders) * 120}`).join(" ")} L 520 170 L 0 170 Z`} fill="url(#fill)"/><path d={`M 0 150 ${visible.map((row, i) => `L ${(i / Math.max(visible.length - 1, 1)) * 520} ${150 - (row.orders / maxOrders) * 120}`).join(" ")}`} fill="none" stroke="#7667ee" strokeWidth="3" strokeLinecap="round" /></svg><div className="period-labels"><span>{visible[0]?.month}</span><span>{visible[Math.floor(visible.length / 2)]?.month}</span><span>{visible[visible.length - 1]?.month}</span></div></article>
          <article className="card next-card"><div className="next-symbol">✦</div><div><p className="eyebrow">NEXT STEP</p><h3>Ask a question<br />about your data.</h3></div><button className="question" onClick={() => setNotice("AI chat is the next feature to connect to your secure Vercel API route")}>What changed this quarter? <Icon name="arrow" size={16} /></button></article>
        </section>
        <p className="privacy"><Icon name="info" size={14} />Your CSV is analysed in this browser and is never uploaded in demo mode.</p>
      </div>
    </section>
  </main>;
}

function Metric({ label, value, change, good }: { label: string; value: string; change: string; good?: boolean }) { return <article className="metric"><p>{label}</p><h3>{value}</h3><span className={good ? "positive" : "muted"}>{good && "↗ "}{change}</span></article>; }
