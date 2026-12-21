"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import { ReceiptModal } from "@/components/ui/ReceiptModal";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { PurchaseStatusCell } from "@/components/orders/PurchaseStatusCell";
import { applyOrderFlow, adminFromOrder, isRefunded, netAmount, notifyOrdersRefresh, orderSyncKey, subscribeOrderData } from "@/lib/orderFlow";
import { formatBDT } from "@/lib/utils";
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

function PaymentCell({ order }: { order: any }) {
  const refunded = isRefunded(order);
  if (refunded) return <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">Refunded</span>;
  if (String(order?.paymentStatus || "").toLowerCase() === "paid") {
    return <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Paid</span>;
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <Link className="btn-primary px-3 py-2 text-xs" href={`/checkout?orderId=${order._id}`}>Pay</Link>
      <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">Pending</span>
    </div>
  );
}

function AmountCell({ order }: { order: any }) {
  const amount = Number(order?.amount || 0);
  const refunded = isRefunded(order);
  if (!refunded) return <>{formatBDT(amount)}</>;
  return (
    <div className="leading-tight">
      <span className="mr-2 text-xs text-slate-400 line-through">{formatBDT(amount)}</span>
      <span className="font-semibold text-slate-900 dark:text-white">{formatBDT(netAmount(order))}</span>
    </div>
  );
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

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [confirmId, setConfirmId] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    try {
      const r = await apiGet<{ data: any[] }>("/api/orders/mine");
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

  const receive = async (id: string) => {
    try {
      await apiPatch(`/api/orders/${id}/status`, { status: "delivered" });
      notifyOrdersRefresh();
      toast.success("Order marked as received");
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

  const totalCost = orders.reduce((sum, o) => {
    if (String(o?.paymentStatus || "").toLowerCase() !== "paid") return sum;
    return sum + netAmount(o);
  }, 0);
  const selected = orders.find((order) => String(order._id) === selectedId) || null;

  return (
    <DashboardShell role="seller" title="My Purchases">
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><p className="text-sm text-slate-500">Total Cost</p><p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-300">{formatBDT(totalCost)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Total Purchases / Orders</p><p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{orders.length}</p></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Amount</th><th className="p-3">Date &amp; Time</th><th className="p-3">Status</th><th className="p-3">Payment</th><th className="p-3">Bill</th></tr></thead>
          <tbody>
            {loadingOrders ? (
              <tr><td colSpan={6}><OrdersOrbitalLoader /></td></tr>
            ) : (
              <>
                {orders.map((o) => (
                  <tr key={o._id} className="border-t align-top dark:border-slate-800">
                    <td className="p-3">{o.listing?.title || "Listing"}</td>
                    <td className="p-3"><AmountCell order={o} /></td>
                    <td className="p-3 whitespace-nowrap"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                    <td className="p-3"><PurchaseStatusCell order={o} admin={adminFromOrder(o)} onReceive={receive} onCancel={(id) => setConfirmId(id)} /></td>
                    <td className="p-3"><PaymentCell order={o} /></td>
                    <td className="p-3"><button type="button" onClick={() => setSelectedId(String(o._id))} className="btn-outline px-3 py-2 text-xs">Bill</button></td>
                  </tr>
                ))}
                {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No purchases yet.</td></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>
      <ReceiptModal order={selected} syncKey={orderSyncKey(selected)} statusContext="seller-purchases" onClose={() => setSelectedId("")} />
      <ConfirmActionModal open={!!confirmId} title="Cancel order" message="Are you sure you want to cancel this?" confirmLabel="Confirm" loading={actionLoading} onClose={() => { if (!actionLoading) setConfirmId(""); }} onConfirm={cancelOrder} />
    </DashboardShell>
  );
}
