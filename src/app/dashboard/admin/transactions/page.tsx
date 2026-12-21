"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { isRefunded, netAmount, refundedCellClass, refundedRowClass, subscribeOrderData } from "@/lib/orderFlow";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  useEffect(()=>{
    const load = () => apiGet<{data:any[]}>("/api/payments/admin/all").then(r=>setPayments(Array.isArray(r.data)?r.data:[])).catch(()=>{});
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(load);
    return () => { window.removeEventListener("focus", onFocus); unsubscribe(); };
  },[]);
  return (
    <DashboardShell role="admin" title="Transactions">
      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <table className="min-w-full text-sm"><thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Tx ID</th><th className="p-3">Buyer</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead>
          <tbody>{payments.map(p=>(<tr key={p._id} className={`border-t ${refundedRowClass(p)}`}><td className="p-3 font-mono text-xs">{p.transactionId}</td><td className="p-3">{p.buyer?.name || "-"}</td><td className={`p-3 ${refundedCellClass(p)}`}>{formatBDT(isRefunded(p) ? netAmount(p) : p.amount)}</td><td className="p-3">{p.method}</td><td className={`p-3 ${refundedCellClass(p)}`}>{isRefunded(p) ? <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">Refunded</span> : <span className="capitalize">{p.status}</span>}</td><td className="p-3">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}</td></tr>))}
          {!payments.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No transactions found.</td></tr>}</tbody>
        </table>
      </div>
    </DashboardShell>
  );
}