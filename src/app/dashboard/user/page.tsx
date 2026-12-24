"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RangeSwitcher, type Range } from "@/components/dashboard/RangeSwitcher";
import { apiGet } from "@/lib/api";
import { applyOrderFlow, effectiveStatus, isPaidOrder, isRefunded, netAmount, subscribeOrderData } from "@/lib/orderFlow";
import { formatBDT } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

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

export default function UserDashboard() {
  const [data, setData] = useState<any>(null);
  const [paidTotal, setPaidTotal] = useState<number | null>(null);
  const [activeOrderCount, setActiveOrderCount] = useState<number | null>(null);
  const [range, setRange] = useState<Range>("month");
  useEffect(()=>{
    let alive = true;
    const load = () => {
      apiGet<{data:any}>(`/api/analytics/user?range=${range}`).then(r=>{ if(alive) setData(r.data); }).catch(()=>{ if(alive) setData(null); });
      apiGet<{data:any[]}>("/api/orders/mine").then(r=>{
        if (!alive) return;
        const rows = (Array.isArray(r.data) ? r.data : []).map(applyOrderFlow);
        setPaidTotal(rows.filter((o:any)=>isPaidOrder(o)).reduce((sum:number,o:any)=>sum+netAmount(o),0));
        setActiveOrderCount(rows.filter((o:any)=>effectiveStatus(o)!=="cancelled" && !isRefunded(o)).length);
      }).catch(()=>{});
    };
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(load);
    return () => { alive = false; window.removeEventListener("focus", onFocus); unsubscribe(); };
  },[range]);
  const s = data?.summary || {};
  const cards = [
    ["Total Orders", activeOrderCount ?? s.totalOrders ?? "-"],
    ["Pending", s.pending ?? "-"],
    ["Delivered", s.Delivered ?? "-"],
    ["Total Spent", formatBDT(paidTotal ?? s.totalSpent ?? 0)],
  ];
  const rows = (data?.monthlyOrders || data?.series || []).map((d:any) => ({ label: formatLabel(String(d.label || d.month || ""), range), orders: Number(d.orders||0), spent: Number(d.spent||d.revenue||0) }));
  const chartData = trimLeadingZeros(rows, ["orders", "spent"]);
  const minWidth = Math.max(100, chartData.length * (range === "hour" ? 42 : 56));
  return (
    <DashboardShell role="user" title="User Overview">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([k,v]) => (<div key={k} className="card p-5"><p className="text-sm text-slate-500">{k}</p><p className="mt-2 text-2xl font-bold">{v}</p></div>))}
      </div>
      <div className="mt-6 card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-semibold">Orders</h3><p className="text-xs text-slate-500 dark:text-slate-400">Activity by {range}</p></div>
          <RangeSwitcher value={range} onChange={setRange} />
        </div>
        <div className="h-72 overflow-x-auto">
          <div className="h-full" style={{ minWidth }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.35} vertical={false} />
                <XAxis dataKey="label" tick={{fontSize:12, fill:"#64748b"}} axisLine={{stroke:"#94a3b8"}} tickLine={{stroke:"#94a3b8"}} minTickGap={16} interval="preserveStartEnd" />
                <YAxis tick={{fontSize:12, fill:"#64748b"}} axisLine={{stroke:"#94a3b8"}} tickLine={{stroke:"#94a3b8"}} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(16,185,129,0.08)" }} contentStyle={{ borderRadius: 12, borderColor: "#99f6e4" }} formatter={(value:any, name:any) => [name === "spent" ? formatBDT(value) : value, name === "spent" ? "Spent" : "Orders"]} />
                <Bar dataKey="orders" name="Orders" fill="#0f766e" radius={[8,8,0,0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
