"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { applyOrderFlow, effectiveStatus, notifyOrdersRefresh, subscribeOrderData } from "@/lib/orderFlow";
import toast from "react-hot-toast";

function DateTimeCell({ value }: { value?: string }) {
  const d = value ? new Date(value) : null;
  const valid = d && !Number.isNaN(d.getTime());
  return (
    <div className="leading-tight">
      <div className="font-semibold text-emerald-600 dark:text-emerald-400">{valid ? d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "-"}</div>
      <div className="mt-0.5 text-xs font-medium text-emerald-700/90 dark:text-emerald-300/90">{valid ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : "-"}</div>
    </div>
  );
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [confirmId, setConfirmId] = useState("");
  const [loading, setLoading] = useState(false);
  const load = async () => { try { const r = await apiGet<{data:any[]}>("/api/orders/seller"); setOrders((Array.isArray(r.data)?r.data:[]).map(applyOrderFlow)); } catch { setOrders([]); } };
  useEffect(()=>{ load(); const onFocus = () => load(); window.addEventListener("focus", onFocus); const unsub = subscribeOrderData(load); return () => { window.removeEventListener("focus", onFocus); unsub(); }; },[]);
  const ship = async (id:string) => { try { await apiPatch(`/api/orders/${id}/status`, {status:"shipped"}); notifyOrdersRefresh(); toast.success("Order updated"); load(); } catch(e:any){ toast.error(e.message);} };
  const cancelOrder = async () => { if (!confirmId) return; setLoading(true); try { await apiPatch(`/api/orders/${confirmId}/status`, {status:"cancelled"}); notifyOrdersRefresh(); toast.success("Order cancelled"); setConfirmId(""); load(); } catch(e:any){ toast.error(e.message);} finally { setLoading(false); } };
  return (
    <DashboardShell role="seller" title="Orders">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Buyer</th><th className="p-3">Amount</th><th className="p-3">Date &amp; Time</th><th className="p-3">Status</th><th className="p-3">Update</th></tr></thead>
          <tbody>
            {orders.map((o)=>{ const status = effectiveStatus(o); return (
              <tr key={o._id} className="border-t dark:border-slate-800">
                <td className="p-3">{o.listing?.title}</td>
                <td className="p-3">{o.buyer?.name}</td>
                <td className="p-3">{formatBDT(o.amount)}</td>
                <td className="p-3 whitespace-nowrap"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                <td className="p-3 capitalize">{status === "delivered" ? "Completed" : status}</td>
                <td className="p-3">
                  {(status === "confirmed" || status === "pending") ? (
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={()=>ship(o._id)} disabled={status!=="confirmed"} className={`min-w-[88px] rounded-lg px-3 py-2 text-xs font-semibold ${status==="confirmed" ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600" : "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>Ship</button>
                      <button type="button" onClick={()=>setConfirmId(String(o._id))} className="min-w-[88px] rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">Cancel</button>
                    </div>
                  ) : <span className="text-xs text-slate-500 dark:text-slate-400">—</span>}
                </td>
              </tr>
            );})}
            {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <ConfirmActionModal open={!!confirmId} title="Cancel order" message="Are you sure you want to cancel this?" confirmLabel="Confirm" loading={loading} onClose={() => { if (!loading) setConfirmId(""); }} onConfirm={cancelOrder} />
    </DashboardShell>
  );
}
