"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  useEffect(()=>{ apiGet<{data:any[]}>("/api/payments/admin/all").then(r=>setPayments(r.data)).catch(()=>{}); },[]);
  return (
    <DashboardShell role="admin" title="Transactions">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm"><thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Tx ID</th><th className="p-3">Buyer</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead>
          <tbody>{payments.map(p=>(<tr key={p._id} className="border-t dark:border-slate-800"><td className="p-3 font-mono text-xs">{p.transactionId}</td><td className="p-3">{p.buyer?.name || "-"}</td><td className="p-3">{formatBDT(p.amount)}</td><td className="p-3">{p.method}</td><td className="p-3 capitalize">{p.status}</td><td className="p-3">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}</td></tr>))}
          {!payments.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No transactions found.</td></tr>}</tbody>
        </table>
      </div>
    </DashboardShell>
  );
}