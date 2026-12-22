"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { ReceiptModal, fulfillmentCopy, orderStatusLabel } from "@/components/ui/ReceiptModal";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { applyOrderFlow, displayStatus, isRefunded, netAmount, notifyOrdersRefresh, orderSyncKey, refundedCellClass, refundedRowClass, subscribeOrderData } from "@/lib/orderFlow";
import toast from "react-hot-toast";

function DateTimeCell({ value }: { value?: string }) {
  const d = value ? new Date(value) : null;
  const valid = d && !Number.isNaN(d.getTime());
  return (
    <div className="whitespace-nowrap leading-tight">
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

function OrdersOrbitalLoader({ label = "Loading orders" }: { label?: string }) {
  const dots = [
    { color: "bg-sky-500", angle: 0 },
    { color: "bg-cyan-400", angle: 60 },
    { color: "bg-teal-400", angle: 120 },
    { color: "bg-emerald-500", angle: 180 },
    { color: "bg-sky-400", angle: 240 },
    { color: "bg-emerald-400", angle: 300 },
  ];
  return (
    <div role="status" aria-live="polite" aria-label={label} className="flex items-center justify-center py-12">
      <div className="relative h-12 w-12 animate-spin" style={{ animationDuration: "1.4s" }}>
        {dots.map((dot, idx) => (
          <span key={idx} className="absolute inset-0 flex items-start justify-center" style={{ transform: `rotate(${dot.angle}deg)` }}>
            <span className={`h-2.5 w-2.5 rounded-full ${dot.color}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

function AmountCell({ order }: { order: any }) {
  return <span className="whitespace-nowrap">{formatBDT(isRefunded(order) ? netAmount(order) : Number(order?.amount || 0))}</span>;
}

export default function AdminOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [loadingPayments, setLoadingPayments] = useState<boolean>(true);
  const [refundId, setRefundId] = useState<string>("");
  const [deleteId, setDeleteId] = useState<string>("");
  const [terminateOpen, setTerminateOpen] = useState(false);
  const [terminateCode, setTerminateCode] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrders = async () => {
    try {
      const r = await apiGet<{ data: any[] }>("/api/orders/admin/all");
      setOrders((Array.isArray(r.data) ? r.data : []).map(applyOrderFlow));
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadPayments = async () => {
    try {
      const r = await apiGet<{ data: any[] }>("/api/payments/admin/all");
      setPayments(Array.isArray(r.data) ? r.data : []);
    } catch {
      setPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  };

  const load = async () => {
    await Promise.allSettled([loadOrders(), loadPayments()]);
  };

  useEffect(() => {
    load();
    const onFocus = () => {
      void load();
    };
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(() => {
      void load();
    });
    return () => {
      window.removeEventListener("focus", onFocus);
      unsubscribe();
    };
  }, []);

  const refund = async () => {
    if (!refundId) return;
    setActionLoading(true);
    try {
      await apiPost(`/api/admin/orders/${refundId}/refund`, {});
      notifyOrdersRefresh();
      toast.success("Order refunded");
      setRefundId("");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const deleteOrder = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await apiDelete(`/api/admin/orders/${deleteId}`);
      setOrders((current) => current.filter((order) => String(order._id) !== deleteId));
      setPayments((current) => current.filter((payment) => String(payment.order ?? payment.orderId ?? "") !== deleteId));
      setDeleteId("");
      notifyOrdersRefresh();
      toast.success("Order deleted");
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const terminateOrders = async () => {
    setActionLoading(true);
    try {
      await apiPost("/api/admin/orders/terminate", { adminEmail: String(user?.email || ""), terminateCode });
      setOrders([]);
      setPayments([]);
      setTerminateCode("");
      setTerminateOpen(false);
      notifyOrdersRefresh();
      toast.success("Our website order history fully deleted.");
      await load();
    } catch (e: any) {
      toast.error(e.message || "Invalid terminate code");
    } finally {
      setActionLoading(false);
    }
  };

  const selected = orders.find((order) => String(order._id) === selectedId) || null;

  return (
    <DashboardShell role="admin" title="Orders & Transactions">
      <div className="card mb-6 w-full max-w-full overflow-x-auto overscroll-x-contain">
        <div className="border-b p-4 font-semibold dark:border-slate-800">Orders</div>
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <tr>
              <th className="whitespace-nowrap p-3">Item</th>
              <th className="whitespace-nowrap p-3">Buyer</th>
              <th className="whitespace-nowrap p-3">Seller</th>
              <th className="whitespace-nowrap p-3">Amount</th>
              <th className="whitespace-nowrap p-3">Date &amp; Time</th>
              <th className="whitespace-nowrap p-3">Status</th>
              <th className="whitespace-nowrap p-3">Payment</th>
              <th className="whitespace-nowrap p-3">Refund</th>
              <th className="whitespace-nowrap p-3">Pay Details</th>
              <th className="whitespace-nowrap p-3">Delete</th>
            </tr>
          </thead>
          <tbody>
            {loadingOrders ? (
              <tr>
                <td colSpan={10}>
                  <OrdersOrbitalLoader label="Loading orders" />
                </td>
              </tr>
            ) : (
              <>
                {orders.map((o) => {
                  const status = displayStatus(o);
                  const refunded = isRefunded(o);
                  const paid = String(o.paymentStatus || "").toLowerCase() === "paid";
                  const canRefund = status === "cancelled" && paid && !refunded;
                  return (
                    <tr key={o._id} className={`border-t ${refundedRowClass(o)}`}>
                      <td className="whitespace-nowrap p-3">{o.listing?.title}</td>
                      <td className="whitespace-nowrap p-3">{o.buyer?.name}</td>
                      <td className="whitespace-nowrap p-3">{o.seller?.name}</td>
                      <td className={`whitespace-nowrap p-3 ${refundedCellClass(o)}`}><AmountCell order={o} /></td>
                      <td className="whitespace-nowrap p-3"><DateTimeCell value={o.createdAt || o.updatedAt} /></td>
                      <td className={`whitespace-nowrap p-3 ${refundedCellClass(o)}`}>
                        <div className="leading-tight">
                          <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses(status)}`}>{orderStatusLabel(status, "admin")}</span>
                          {fulfillmentCopy(status) && <p className="mt-1 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">{fulfillmentCopy(status)}</p>}
                        </div>
                      </td>
                      <td className={`whitespace-nowrap p-3 ${refundedCellClass(o)}`}>
                        {refunded ? (
                          <span className="inline-flex whitespace-nowrap rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">Refunded</span>
                        ) : (
                          <span className="capitalize">{o.paymentStatus}</span>
                        )}
                      </td>
                      <td className={`whitespace-nowrap p-3 ${refundedCellClass(o)}`}>
                        <button type="button" onClick={() => canRefund && setRefundId(String(o._id))} disabled={!canRefund} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${canRefund ? "bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-600" : "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
                          Refund
                        </button>
                      </td>
                      <td className="whitespace-nowrap p-3">
                        <button type="button" onClick={() => setSelectedId(String(o._id))} className="btn-outline whitespace-nowrap px-3 py-2 text-xs">Pay Details</button>
                      </td>
                      <td className="whitespace-nowrap p-3">
                        <button type="button" onClick={() => setDeleteId(String(o._id))} className="btn-outline whitespace-nowrap px-3 py-2 text-xs">Delete</button>
                      </td>
                    </tr>
                  );
                })}
                {!orders.length && <tr><td className="p-6 text-slate-500" colSpan={10}>No orders.</td></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <div className="border-b p-4 font-semibold dark:border-slate-800">Transactions / Payments</div>
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <tr>
              <th className="whitespace-nowrap p-3">Tx ID</th>
              <th className="whitespace-nowrap p-3">Buyer</th>
              <th className="whitespace-nowrap p-3">Amount</th>
              <th className="whitespace-nowrap p-3">Method</th>
              <th className="whitespace-nowrap p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loadingPayments ? (
              <tr>
                <td colSpan={5}>
                  <OrdersOrbitalLoader label="Loading transactions" />
                </td>
              </tr>
            ) : (
              <>
                {payments.map((p) => (
                  <tr key={p._id} className={`border-t ${refundedRowClass(p)}`}>
                    <td className="whitespace-nowrap p-3 font-mono text-xs">{p.transactionId}</td>
                    <td className="whitespace-nowrap p-3">{p.buyer?.name}</td>
                    <td className={`whitespace-nowrap p-3 ${refundedCellClass(p)}`}><span className="whitespace-nowrap">{formatBDT(isRefunded(p) ? netAmount(p) : p.amount)}</span></td>
                    <td className="whitespace-nowrap p-3">{p.method}</td>
                    <td className={`whitespace-nowrap p-3 ${refundedCellClass(p)}`}>
                      {isRefunded(p) ? (
                        <span className="inline-flex whitespace-nowrap rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">Refunded</span>
                      ) : (
                        <span className="capitalize">{p.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {!payments.length && <tr><td className="p-6 text-slate-500" colSpan={5}>No payments.</td></tr>}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-200">This button can delete every order history.</div>
        <button type="button" onClick={() => setTerminateOpen(true)} className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">Delete Whole Orders</button>
      </div>

      <ReceiptModal order={selected} syncKey={orderSyncKey(selected)} statusContext="admin" onClose={() => setSelectedId("")} />
      <ConfirmActionModal open={!!refundId} title="Refund order" message="Are you sure you want to refund this?" confirmLabel="Confirm" tone="warning" loading={actionLoading} onClose={() => { if (!actionLoading) setRefundId(""); }} onConfirm={refund} />
      <ConfirmActionModal open={!!deleteId} title="Delete order" message="Are you sure you want to delete this order?" confirmLabel="Delete" loading={actionLoading} onClose={() => { if (!actionLoading) setDeleteId(""); }} onConfirm={deleteOrder} />
      {terminateOpen && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/45 p-4 sm:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget && !actionLoading) setTerminateOpen(false); }}>
          <form onSubmit={(e) => { e.preventDefault(); void terminateOrders(); }} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900" role="dialog" aria-modal="true" aria-label="Terminate code">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Terminate code</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Enter the terminate code to delete all order history.</p>
            <input className="input mt-4" type="password" value={terminateCode} onChange={(e) => setTerminateCode(e.target.value)} placeholder="Terminate code" aria-label="Terminate code" />
            <div className="mt-5 flex items-center justify-end gap-3">
              <button type="button" onClick={() => { if (!actionLoading) { setTerminateOpen(false); setTerminateCode(""); } }} disabled={actionLoading} className="btn-outline px-4 py-2 text-sm disabled:opacity-60">Cancel</button>
              <button type="submit" disabled={actionLoading || !terminateCode} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60 dark:bg-red-500 dark:hover:bg-red-600">{actionLoading ? "Please wait..." : "Confirm"}</button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}