"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RangeSwitcher, type Range } from "@/components/dashboard/RangeSwitcher";
import { apiGet } from "@/lib/api";
import { subscribeOrderData } from "@/lib/orderFlow";
import { useRoleGuards } from "@/lib/roleGuards";
import { formatBDT } from "@/lib/utils";
import { Area, AreaChart, CartesianGrid, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Link from "next/link";

function formatLabel(label: string, range: Range) {
  const raw = String(label || "");
  const d = new Date(raw.includes("T") ? raw : raw.includes(" ") ? raw.replace(" ", "T") : raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (!Number.isNaN(d.getTime())) {
    if (range === "hour") return d.toLocaleTimeString([], { hour: "numeric" });
    if (range === "day") return d.toLocaleDateString([], { month: "short", day: "numeric" });
    if (range === "month") return d.toLocaleDateString([], { month: "short", year: "2-digit" });
  }
  if (range === "week") { const m = raw.match(/(\d{4})-W(\d{2})/); if (m) return `W${m[2]} ${m[1].slice(2)}`; }
  return raw || "-";
}
function trimLeadingZeros<T extends Record<string, any>>(rows: T[], keys: string[]) {
  const first = rows.findIndex((r) => keys.some((k) => Number(r[k] || 0) !== 0));
  if (first <= 0) return rows;
  return rows.slice(first);
}

export default function SellerDashboard() {
  const { sellerBlocked, guardSellerAction } = useRoleGuards();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [range, setRange] = useState<Range>("month");
  useEffect(() => {
    let alive = true;
    const load = () => apiGet<{data:any}>(`/api/analytics/seller?range=${range}`).then(r=>{ if(alive) setData(r.data); }).catch((e)=>{ if(alive) setErr(e.message); });
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(load);
    return () => { alive = false; window.removeEventListener("focus", onFocus); unsubscribe(); };
  }, [range]);
  if (err) return (
    <DashboardShell role="seller" title="Seller Overview">
      <div className="card p-8">
        <h3 className="font-semibold text-amber-700">Seller access pending or unavailable</h3>
        <p className="mt-2 text-sm text-slate-600">{err}. If you just registered, submit a seller application and wait for admin approval.</p>
        <Link href="/become-a-seller" onClick={(e) => { if (guardSellerAction(e)) return; }} aria-disabled={sellerBlocked} className={`btn-primary mt-4 ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}>Become a Seller</Link>
      </div>
    </DashboardShell>
  );
  const s = data?.summary || {};
  const rev = Number(s.totalRevenue ?? s.revenue ?? 0);
  const paymentsCount = Number(s.payments ?? s.totalPayments ?? s.paymentsCount ?? 0);
  const cards = [
    ["Total Listings", s.totalListings ?? 0],
    ["Approved", s.approved ?? 0],
    ["Pending", s.pending ?? 0],
    ["Total Payments", Number.isFinite(paymentsCount) ? paymentsCount : 0],
    ["Sales Revenue", formatBDT(Number.isFinite(rev) ? rev : 0)],
  ];
  const rows = (data?.monthlySales || data?.series || []).map((d:any) => ({ label: formatLabel(String(d.label || d.month || ""), range), sales: Number(d.sales||d.orders||0), revenue: Number(d.revenue||0) }));
  const chartData = trimLeadingZeros(rows, ["sales", "revenue"]);
  const activePoints = chartData.filter((r:any) => Number(r.sales||0) !== 0 || Number(r.revenue||0) !== 0);
  const singlePoint = activePoints.length === 1 ? activePoints[0] : null;
  const minWidth = Math.max(100, chartData.length * (range === "hour" ? 42 : 56));
  return (
    <DashboardShell role="seller" title="Seller Overview">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([k,v]) => (<div key={k} className="card p-5"><p className="text-sm text-slate-500">{k}</p><p className="mt-2 text-2xl font-bold">{v}</p></div>))}
      </div>
      <div className="mt-6 card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-semibold">Sales & Revenue</h3><p className="text-xs text-slate-500 dark:text-slate-400">Sales only — purchases excluded · by {range}</p></div>
          <RangeSwitcher value={range} onChange={setRange} />
        </div>
        <div className="h-72 overflow-x-auto">
          <div className="h-full" style={{ minWidth }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="sellerRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.35} vertical={false} />
                <XAxis dataKey="label" tick={{fontSize:12, fill:"#64748b"}} axisLine={{stroke:"#94a3b8"}} tickLine={{stroke:"#94a3b8"}} minTickGap={16} interval="preserveStartEnd" />
                <YAxis tick={{fontSize:12, fill:"#64748b"}} axisLine={{stroke:"#94a3b8"}} tickLine={{stroke:"#94a3b8"}} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#99f6e4" }} formatter={(value:any, name:any) => [name === "revenue" ? formatBDT(value) : value, name]} />
                <Legend />
                {singlePoint && <ReferenceLine segment={[{ x: singlePoint.label, y: 0 }, { x: singlePoint.label, y: Math.max(Number(singlePoint.sales||0), Number(singlePoint.revenue||0)) }]} stroke="#10b981" strokeOpacity={0.45} strokeDasharray="4 4" />}
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0f766e" fill="url(#sellerRevenue)" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2, fill: "#14b8a6", stroke: "#0f766e" }} activeDot={{ r: 6, fill: "#0f766e", stroke: "#ccfbf1", strokeWidth: 2 }} />
                <Line type="monotone" dataKey="sales" name="Sales" stroke="#059669" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "#34d399", stroke: "#059669" }} activeDot={{ r: 6, fill: "#059669", stroke: "#ccfbf1", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
