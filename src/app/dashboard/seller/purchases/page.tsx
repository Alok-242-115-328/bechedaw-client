"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import { ReceiptModal } from "@/components/ui/ReceiptModal";
import { PurchaseStatusCell } from "@/components/orders/PurchaseStatusCell";
import { applyOrderFlow, adminFromOrder, notifyOrdersRefresh, orderSyncKey, subscribeOrderData } from "@/lib/orderFlow";
import Link from "next/link";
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

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  const load = async () => {
    try {
      const r = await apiGet<{ data: any[] }>("/api/orders/mine");
      setOrders((Array.isArray(r.data) ? r.data : []).map(applyOrderFlow));
    } catch {
      setOrders([]);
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

  const totalCost = orders.reduce((sum, o) => sum + (String(o?.paymentStatus || "").toLowerCase() === "paid" ? Number(o.amount || 0) : 0), 0);
  const selected = orders.find((order) => String(order._id) === selectedId) || null;

  return (
    <DashboardShell role="seller" title="My Purchases">
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><p className="text-sm text-slate-500">Total Cost</p><p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-300">${totalCost.toLocaleString()}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Total Purchases / Orders</p><p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{orders.length}</p></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Amount</th><th className="p-3">Date &amp; Time</th><th className="p-3">Status</th><th className="p-3">Payment</th><th className="p-3">Bill</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-t align-top dark:border-slate-800">
                <td className="p-3">{o.listing?.title || "Listing"}</td>
                <td className="p-3">${Number(o.amount).toLocaleString()}</td>
                <td className="p-3 whitespace-nowrap"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                <td className="p-3"><PurchaseStatusCell order={o} admin={adminFromOrder(o)} onReceive={receive} /></td>
                <td className="p-3"><PaymentCell order={o} /></td>
                <td className="p-3"><button type="button" onClick={() => setSelectedId(String(o._id))} className="btn-outline px-3 py-2 text-xs">Bill</button></td>
              </tr>
            ))}
            {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No purchases yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <ReceiptModal order={selected} syncKey={orderSyncKey(selected)} statusContext="seller-purchases" onClose={() => setSelectedId("")} />
    </DashboardShell>
  );
}
