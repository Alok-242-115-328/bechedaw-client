"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import {
  isRefunded,
  netAmount,
  refundedCellClass,
  refundedRowClass,
  subscribeOrderData,
} from "@/lib/orderFlow";

const DOTS = [
  { angle: 0, color: "#10b981", opacity: 1 },
  { angle: 60, color: "#06b6d4", opacity: 0.9 },
  { angle: 120, color: "#38bdf8", opacity: 0.8 },
  { angle: 180, color: "#0ea5e9", opacity: 0.7 },
  { angle: 240, color: "#22d3ee", opacity: 0.55 },
  { angle: 300, color: "#34d399", opacity: 0.4 },
];

function SixDotSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading transactions"
      className="flex items-center justify-center py-14"
    >
      <div className="relative h-12 w-12 animate-spin [animation-duration:1.4s]">
        {DOTS.map((d) => (
          <span
            key={d.angle}
            style={{
              transform: `rotate(${d.angle}deg) translateY(-17px)`,
              backgroundColor: d.color,
              opacity: d.opacity,
            }}
            className="absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-2.5 w-2.5 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const load = () =>
      apiGet<{ data: any[] }>("/api/payments/admin/all")
        .then((r) => {
          if (active) setPayments(Array.isArray(r.data) ? r.data : []);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });

    load();
    const onFocus = () => {
      void load();
    };
    window.addEventListener("focus", onFocus);
    const unsubscribe = subscribeOrderData(() => {
      void load();
    });
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      unsubscribe();
    };
  }, []);

  return (
    <DashboardShell role="admin" title="Transactions">
      {loading ? (
        <SixDotSpinner />
      ) : (
        <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200/80 shadow-xs dark:border-slate-800">
          <table className="min-w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-100/90 text-left text-slate-700 dark:border-slate-800 dark:bg-slate-800/90 dark:text-slate-200">
              <tr>
                <th className="whitespace-nowrap p-3.5 font-semibold">Tx ID</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Buyer</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Amount</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Method</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Status</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {payments.map((p) => (
                <tr
                  key={p._id}
                  className={`border-t transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${refundedRowClass(p)}`}
                >
                  <td className="whitespace-nowrap p-3.5 font-mono text-xs">
                    {p.transactionId}
                  </td>
                  <td className="whitespace-nowrap p-3.5">
                    {p.buyer?.name || "-"}
                  </td>
                  <td className={`whitespace-nowrap p-3.5 ${refundedCellClass(p)}`}>
                    {formatBDT(isRefunded(p) ? netAmount(p) : p.amount)}
                  </td>
                  <td className="whitespace-nowrap p-3.5">{p.method}</td>
                  <td className={`whitespace-nowrap p-3.5 ${refundedCellClass(p)}`}>
                    {isRefunded(p) ? (
                      <span className="inline-flex whitespace-nowrap rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                        Refunded
                      </span>
                    ) : (
                      <span className="capitalize">{p.status}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap p-3.5">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))}
              {!payments.length && (
                <tr>
                  <td
                    className="p-6 text-slate-500 dark:text-slate-400"
                    colSpan={6}
                  >
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}