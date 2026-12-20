"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

function DateTimeCell({ value }: { value?: string }) {
  const d = value ? new Date(value) : null;
  const valid = d && !Number.isNaN(d.getTime());
  return (
    <div className="leading-tight">
      <div className="font-semibold text-emerald-600 dark:text-emerald-400">{valid ? d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—"}</div>
      <div className="mt-0.5 text-xs font-medium text-emerald-700/90 dark:text-emerald-300/90">{valid ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : "—"}</div>
    </div>
  );
}

function OrdersOrbitalLoader() {
  const dots = [
    { color: "bg-sky-500", angle: 0 },
    { color: "bg-cyan-400", angle: 60 },
    { color: "bg-teal-400", angle: 120 },
    { color: "bg-emerald-500", angle: 180 },
    { color: "bg-sky-400", angle: 240 },
    { color: "bg-emerald-400", angle: 300 },
  ];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading orders"
      className="flex items-center justify-center py-12"
    >
      <div
        className="relative h-12 w-12 animate-spin"
        style={{ animationDuration: "4s" }}
      >
        {dots.map((dot, idx) => (
          <span
            key={idx}
            className="absolute inset-0 flex items-start justify-center"
            style={{ transform: `rotate(${dot.angle}deg)` }}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${dot.color}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const load = () =>
    apiGet<{ data: any[] }>("/api/orders/seller")
      .then((r) => setOrders(Array.isArray(r?.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  useEffect(() => { load(); }, []);
  const setStatus = async (id: string, status: string) => { try { await apiPatch(`/api/orders/${id}/status`, { status }); toast.success("Order updated"); load(); } catch (e: any) { toast.error(e.message); } };
  return (
    <DashboardShell role="seller" title="Orders">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Buyer</th><th className="p-3">Amount</th><th className="p-3">Date &amp; Time</th><th className="p-3">Status</th><th className="p-3">Update</th></tr></thead>
          <tbody>
            {loadingOrders ? (
              <tr>
                <td colSpan={6}>
                  <OrdersOrbitalLoader />
                </td>
              </tr>
            ) : (
              <>
                {orders.map((o) => (
                  <tr key={o._id} className="border-t dark:border-slate-800">
                    <td className="p-3">{o.listing?.title}</td>
                    <td className="p-3">{o.buyer?.name}</td>
                    <td className="p-3">${Number(o.amount).toLocaleString()}</td>
                    <td className="p-3 whitespace-nowrap"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                    <td className="p-3 capitalize">{o.status}</td>
                    <td className="p-3">
                      <select className="input py-1.5" defaultValue={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>
                        {["pending", "confirmed", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
                {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No orders yet.</td></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}