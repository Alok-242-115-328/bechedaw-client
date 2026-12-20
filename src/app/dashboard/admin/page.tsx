"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfilePhotoEditor } from "@/components/profile/ProfilePhotoEditor";
import { RangeSwitcher, type Range } from "@/components/dashboard/RangeSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { apiGet, apiPatch } from "@/lib/api";
import { notifyOrdersRefresh } from "@/lib/orderFlow";
import toast from "react-hot-toast";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#0f766e", "#14b8a6", "#2dd4bf", "#5eead4", "#0d9488", "#99f6e4"];

function AdminProfileEditor({ user }: { user: any }) {
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const next = {
      name: String(user?.name || ""),
      email: String(user?.email || ""),
      phone: String(user?.phone || ""),
      address: String(user?.address || ""),
    };
    setForm((current) => ({ ...current, ...next }));
  }, [user]);

  useEffect(() => {
    let alive = true;
    apiGet<{ data?: any; user?: any }>("/api/users/me")
      .then((r) => {
        if (!alive) return;
        const value = (r as any)?.data || (r as any)?.user || {};
        setForm((current) => ({
          ...current,
          name: String(value.name || current.name || ""),
          email: String(value.email || current.email || ""),
          phone: String(value.phone || current.phone || ""),
          address: String(value.address || current.address || ""),
        }));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const save = async () => {
    if (form.name.trim().length < 2) return toast.error("Name must be at least 2 characters");
    setSaving(true);
    try {
      const patch = { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() };
      const res = await apiPatch<{ data?: any; user?: any }>("/api/users/me", patch);
      const saved = (res as any)?.data || (res as any)?.user || {};
      setUser({ ...(user || {}), ...saved, ...patch });
      setForm((current) => ({ ...current, ...patch }));
      notifyOrdersRefresh();
      toast.success("Profile updated");
    } catch (e: any) {
      toast.error(e?.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card max-w-2xl p-6">
      <h2 className="font-semibold text-slate-900 dark:text-white">Admin Profile</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Contact details shown to buyers on cancelled orders.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Name</span>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</span>
          <input className="input cursor-default opacity-70" value={form.email} readOnly />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Phone</span>
          <input
            className="input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Not provided"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Address</span>
          <input
            className="input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Not provided"
          />
        </label>
      </div>
      <div className="mt-4">
        <button type="button" onClick={save} disabled={saving} className="btn-primary px-4 py-2">
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [range, setRange] = useState<Range>("month");

  useEffect(() => {
    let alive = true;
    const load = () =>
      apiGet<{ data: any }>(`/api/analytics/admin?range=${range}`)
        .then((r) => {
          if (alive) setData(r.data);
        })
        .catch((e) => {
          if (alive) setErr(e.message);
        });
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      alive = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [range]);

  if (err) {
    return (
      <DashboardShell role="admin" title="Admin Overview">
        <div className="space-y-6">
          <ProfilePhotoEditor user={user} />
          <AdminProfileEditor user={user} />
          <div className="card p-6 text-red-600">{err} (admin login required)</div>
        </div>
      </DashboardShell>
    );
  }

  const s = data?.summary || {};
  const rev = Number(s.totalRevenue ?? s.revenue ?? 0);
  const totalOrdersCount = Number(s.orders ?? 0);
  const paymentsCount = Number(s.payments ?? s.totalPayments ?? s.paymentsCount ?? 0);

  const cards = [
    ["Users", s.users ?? 0],
    ["Sellers", s.sellers ?? 0],
    ["Listings", s.listings ?? 0],
    ["Orders", totalOrdersCount],
    ["Payments", Number.isFinite(paymentsCount) ? paymentsCount : 0],
    ["Revenue", `$${Number.isFinite(rev) ? rev.toLocaleString() : "0"}`],
  ];

  const formatLabel = (label: string) => {
    const raw = String(label || "");
    const d = new Date(
      raw.includes("T")
        ? raw
        : raw.includes(" ")
        ? raw.replace(" ", "T")
        : raw.length === 10
        ? `${raw}T00:00:00`
        : raw
    );
    if (!Number.isNaN(d.getTime())) {
      if (range === "hour") return d.toLocaleTimeString([], { hour: "numeric" });
      if (range === "day") return d.toLocaleDateString([], { month: "short", day: "numeric" });
      if (range === "month") return d.toLocaleDateString([], { month: "short", year: "2-digit" });
    }
    if (range === "week") {
      const m = raw.match(/(\d{4})-W(\d{2})/);
      if (m) return `W${m[2]} ${m[1].slice(2)}`;
    }
    return raw || "?";
  };

  const rows = (data?.monthlyOrders || data?.series || []).map((d: any) => ({
    label: formatLabel(String(d.label || d.month || "")),
    orders: Number(d.orders || 0),
    revenue: Number(d.revenue || 0),
  }));

  const first = rows.findIndex((r: any) => r.orders !== 0 || r.revenue !== 0);
  let chartData = first > 0 ? rows.slice(first) : rows;

  // যদি একটাই পয়েন্ট থাকে (যেমন: প্রথম সপ্তাহ/মাস), তবে উপরের summary.orders এর সাথে মিলিয়ে মূলবিন্দু (0) থেকে লাইন টানা
  const activePoints = chartData.filter((r: any) => Number(r.orders || 0) !== 0 || Number(r.revenue || 0) !== 0);
  if (activePoints.length === 1) {
    const only = activePoints[0];
    const syncedOrders = totalOrdersCount > 0 ? totalOrdersCount : only.orders;
    chartData = [
      { label: "Start", orders: 0, revenue: 0 },
      { ...only, orders: syncedOrders },
    ];
  } else if (chartData.length > 0 && (range === "month" || range === "week")) {
    const seriesSum = chartData.reduce((acc: number, item: any) => acc + Number(item.orders || 0), 0);
    if (totalOrdersCount > seriesSum) {
      const diff = totalOrdersCount - seriesSum;
      chartData = chartData.map((item: any, idx: number) =>
        idx === chartData.length - 1 ? { ...item, orders: Number(item.orders || 0) + diff } : item
      );
    }
    // যদি প্রথম পয়েন্ট ০ না হয়, মূলবিন্দু থেকে লাইন শুরুর জন্য Start (0) যোগ করা
    if (chartData[0].orders !== 0) {
      chartData = [{ label: "Start", orders: 0, revenue: 0 }, ...chartData];
    }
  }

  const maxOrders = chartData.reduce((m: number, r: any) => Math.max(m, Number(r.orders || 0)), 0);
  const yAxisMax = Math.max(maxOrders, totalOrdersCount, 0) + 4; // সবসময় ৪ ঘর হাতে রাখা

  const singlePointLabel = activePoints.length === 1 ? activePoints[0].label : null;
  const minWidth = Math.max(100, chartData.length * (range === "hour" ? 42 : 72));

  const categories = (data?.popularCategories || []).map((d: any) => ({
    name: d.category || d.name || "Other",
    value: Number(d.listings || d.value || 0),
  }));
  const catTotal = categories.reduce((a: number, c: any) => a + Number(c.value || 0), 0);
  const catData = categories.length ? categories : [{ name: "No data", value: 1 }];
  const pieMinWidth = Math.max(360, categories.length * 60);

  const pieLabel = (props: any) => {
    const name = props?.name ?? "";
    const value = Number(props?.value || 0);
    const pct = catTotal > 0 ? Math.round((value / catTotal) * 100) : 0;
    return catTotal > 0 ? `${name} ${pct}%` : name;
  };

  return (
    <DashboardShell role="admin" title="Admin Overview">
      <div className="space-y-6">
        <ProfilePhotoEditor user={user} />
        <AdminProfileEditor user={user} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {cards.map(([k, v]) => (
            <div key={k} className="card p-5">
              <p className="text-sm text-slate-500">{k}</p>
              <p className="mt-2 text-2xl font-bold">{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Orders & Revenue Chart */}
          <div className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Orders &amp; Revenue</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Activity by {range}</p>
              </div>
              <RangeSwitcher value={range} onChange={setRange} />
            </div>
            <div className="h-72 overflow-x-auto">
              <div className="h-full" style={{ minWidth }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 24, right: 20, left: -10, bottom: 4 }}>
                    <defs>
                      <linearGradient id="adminOrders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#64748b" strokeOpacity={0.35} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={{ stroke: "#94a3b8" }}
                      tickLine={{ stroke: "#94a3b8" }}
                      minTickGap={16}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      domain={[0, yAxisMax]}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={{ stroke: "#94a3b8" }}
                      tickLine={{ stroke: "#94a3b8" }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, borderColor: "#99f6e4" }}
                      formatter={(value: any, name: any) => [
                        name === "revenue" ? `$${Number(value).toLocaleString()}` : value,
                        name,
                      ]}
                    />
                    <Legend />
                    {singlePointLabel && (
                      <ReferenceLine
                        x={singlePointLabel}
                        stroke="#10b981"
                        strokeOpacity={0.35}
                        strokeDasharray="4 4"
                      />
                    )}
                    <Area
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="#0f766e"
                      fill="url(#adminOrders)"
                      strokeWidth={2.5}
                      dot={{ r: 4, strokeWidth: 2, fill: "#14b8a6", stroke: "#0f766e" }}
                      activeDot={{ r: 6, fill: "#0f766e", stroke: "#ccfbf1", strokeWidth: 2 }}
                    >
                      <LabelList
                        dataKey="orders"
                        position="top"
                        offset={10}
                        fill="#14b8a6"
                        fontSize={12}
                        fontWeight={600}
                        formatter={(val: any) => (Number(val) > 0 ? val : "")}
                      />
                    </Area>
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#059669"
                      strokeWidth={2}
                      dot={{ r: 4, strokeWidth: 2, fill: "#34d399", stroke: "#059669" }}
                      activeDot={{ r: 6, fill: "#059669", stroke: "#ccfbf1", strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Popular Categories Pie Chart (with horizontal & vertical scroll/slider) */}
          <div className="card p-5">
            <h3 className="mb-1 font-semibold">Popular Categories</h3>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">Approved listings by category</p>
            <div className="h-72 overflow-auto">
              <div className="h-full min-h-[270px]" style={{ minWidth: pieMinWidth }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 24, right: 24, bottom: 16, left: 24 }}>
                    <Pie
                      data={catData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                      label={pieLabel}
                      labelLine={!!categories.length}
                    >
                      {catData.map((_: any, i: number) => (
                        <Cell key={i} fill={categories.length ? COLORS[i % COLORS.length] : "#cbd5e1"} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any, name: any) => {
                        const v = Number(value || 0);
                        const pct = catTotal > 0 ? ((v / catTotal) * 100).toFixed(0) : "0";
                        return [`${v} (${pct}%)`, name];
                      }}
                    />
                    <Legend
                      formatter={(value: any) => {
                        const item = categories.find((c: any) => c.name === value);
                        const v = Number(item?.value || 0);
                        const pct = catTotal > 0 ? ((v / catTotal) * 100).toFixed(0) : "0";
                        return `${value} (${pct}%)`;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}