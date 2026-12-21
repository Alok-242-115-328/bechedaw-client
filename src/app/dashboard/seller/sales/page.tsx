"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { ReceiptModal, fulfillmentCopy, orderStatusLabel } from "@/components/ui/ReceiptModal";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { applyOrderFlow, displayStatus, isRefunded, netAmount, notifyOrdersRefresh, orderSyncKey, refundedCellClass, refundedRowClass, subscribeOrderData } from "@/lib/orderFlow";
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

function statusClasses(status: string) {
  if (status === "refunded") return "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300";
  if (status === "cancelled") return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  if (status === "confirmed" || status === "delivered") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  if (status === "shipped") return "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
}

function OrdersOrbitalLoader() {
  const dots = [{ color: "bg-sky-500", angle: 0 }, { color: "bg-cyan-400", angle: 60 }, { color: "bg-teal-400", angle: 120 }, { color: "bg-emerald-500", angle: 180 }, { color: "bg-sky-400", angle: 240 }, { color: "bg-emerald-400", angle: 300 }];
  return (
    <div role="status" aria-live="polite" aria-label="Loading orders" className="flex items-center justify-center py-12">
      <div className="relative h-12 w-12 animate-spin" style={{ animationDuration: "4s" }}>
        {dots.map((dot, idx) => (<span key={idx} className="absolute inset-0 flex items-start justify-center" style={{ transform: `rotate(${dot.angle}deg)` }}><span className={`h-2.5 w-2.5 rounded-full ${dot.color}`} /></span>))}
      </div>
    </div>
  );
}

export default function SellerSalesPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [confirmId, setConfirmId] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    try {
      const r = await apiGet<{ data: any[] }>("/api/orders/seller");
      setOrders((Array.isArray(r.data) ? r.data : []).map(applyOrderFlow));
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(load);
    return () => { window.removeEventListener("focus", onFocus); unsubscribe(); };
  }, []);

  const ship = async (id: string) => {
    try {
      await apiPatch(`/api/orders/${id}/status`, { status: "shipped" });
      notifyOrdersRefresh();
      toast.success("Order marked as shipped");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const cancelOrder = async () => {
    if (!confirmId) return;
    setActionLoading(true);
    try {
      await apiPatch(`/api/orders/${confirmId}/status`, { status: "cancelled" });
      notifyOrdersRefresh();
      toast.success("Order cancelled");
      setConfirmId("");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const selected = orders.find((order) => String(order._id) === selectedId) || null;

  return (
    <DashboardShell role="seller" title="Sales / Orders">
      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Buyer</th><th className="p-3">Amount</th><th className="p-3">Date &amp; Time</th><th className="p-3">Status</th><th className="p-3">Payment</th><th className="p-3">Update</th><th className="p-3">Pay Details</th></tr></thead>
          <tbody>
            {loadingOrders ? (
              <tr><td colSpan={8}><OrdersOrbitalLoader /></td></tr>
            ) : (
              <>
                {orders.map((o) => {
                  const status = displayStatus(o);
                  return (
                    <tr key={o._id} className={`border-t ${refundedRowClass(o)}`}>
                      <td className="p-3">{o.listing?.title}</td>
                      <td className="p-3">{o.buyer?.name}</td>
                      <td className={`p-3 ${refundedCellClass(o)}`}>{formatBDT(isRefunded(o) ? netAmount(o) : o.amount)}</td>
                      <td className="p-3 whitespace-nowrap"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                      <td className={`p-3 ${refundedCellClass(o)}`}><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses(status)}`}>{orderStatusLabel(status, "seller-sales")}</span></td>
                      <td className={`p-3 ${refundedCellClass(o)}`}>{isRefunded(o) ? <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">Refunded</span> : String(o.paymentStatus || "").toLowerCase() === "paid" ? <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Paid</span> : <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">Pending</span>}</td>
                      <td className="p-3">
                        {(status === "confirmed" || status === "pending") ? (
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => ship(o._id)} disabled={status !== "confirmed"} className={`min-w-[88px] rounded-lg px-3 py-2 text-xs font-semibold transition ${status === "confirmed" ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600" : "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>Ship</button>
                            <button type="button" onClick={() => setConfirmId(String(o._id))} className="min-w-[88px] rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">Cancel</button>
                          </div>
                        ) : status === "shipped" ? (
                          <div className="leading-tight"><span className="inline-flex rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">Shipped / Awaiting buyer</span><div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Seller shipped the product</div></div>
                        ) : status === "delivered" ? (
                          <div className="leading-tight"><span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Completed</span><div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{fulfillmentCopy(status)}</div></div>
                        ) : (
                          <span className="text-xs text-slate-500 dark:text-slate-400">—</span>
                        )}
                      </td>
                      <td className="p-3"><button type="button" onClick={() => setSelectedId(String(o._id))} className="btn-outline px-3 py-2 text-xs">Pay Details</button></td>
                    </tr>
                  );
                })}
                {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={8}>No sales yet.</td></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>
      <ReceiptModal order={selected} syncKey={orderSyncKey(selected)} statusContext="seller-sales" onClose={() => setSelectedId("")} />
      <ConfirmActionModal open={!!confirmId} title="Cancel order" message="Are you sure you want to cancel this?" confirmLabel="Confirm" loading={actionLoading} onClose={() => { if (!actionLoading) setConfirmId(""); }} onConfirm={cancelOrder} />
    </DashboardShell>
  );
}
