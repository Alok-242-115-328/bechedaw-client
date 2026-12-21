"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

function Inner() {
  const sp = useSearchParams();
  const orderId = sp.get("orderId") || "";
  const sessionId = sp.get("session_id") || sp.get("sessionId") || "";
  const tx = sp.get("tx") || "";
  const [status, setStatus] = useState<"verifying" | "verified" | "failed">("verifying");
  const [details, setDetails] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) { setStatus("failed"); setError("Missing Stripe session."); return; }
    const q = new URLSearchParams({ session_id: sessionId });
    if (orderId) q.set("orderId", orderId);
    apiGet<{ data?: any }>(`/api/payments/verify?${q.toString()}`)
      .then((r) => { setDetails((r as any)?.data || null); setStatus("verified"); })
      .catch((e: any) => { setError(e?.message || "Payment verification failed"); setStatus("failed"); });
  }, [sessionId, orderId]);

  const paidOrderId = details?.order?._id || orderId;
  const amount = details?.order?.amount ?? details?.payment?.amount;
  const txId = details?.payment?.transactionId || tx;
  return (
    <main className="container-shell py-20 text-center">
      <div className="mx-auto max-w-lg card p-10">
        <div className={`mx-auto h-14 w-14 rounded-full flex items-center justify-center text-2xl ${status === "verified" ? "bg-green-100 text-green-700" : status === "failed" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200"}`}>
          {status === "verified" ? "✓" : status === "failed" ? "!" : <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-brand" />}
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold">{status === "verified" ? "Payment Successful" : status === "failed" ? "Payment Not Verified" : "Verifying Payment"}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">{status === "verified" ? "Your payment was verified and the order was updated." : status === "failed" ? (error || "Stripe did not confirm this payment.") : "Confirming your Stripe payment..."}</p>
        <div className="mt-4 space-y-1 text-sm text-slate-500 dark:text-slate-400">
          {paidOrderId && <p>Order: <span className="font-mono">{paidOrderId}</span></p>}
          {amount != null && <p>Amount: <span className="font-semibold">{formatBDT(amount)}</span></p>}
          {txId && <p>Transaction: <span className="font-mono">{txId}</span></p>}
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard/user/orders" className="btn-primary">My Orders</Link>
          {status === "failed" ? <Link href={orderId ? `/checkout?orderId=${orderId}` : "/listings"} className="btn-outline">Try Again</Link> : <Link href="/listings" className="btn-outline">Continue Browsing</Link>}
        </div>
      </div>
    </main>
  );
}
export default function PaymentSuccess() { return <Suspense fallback={<main className="container-shell py-20">Loading...</main>}><Inner/></Suspense>; }
