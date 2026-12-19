"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function Inner() {
  const sp = useSearchParams();
  const orderId = sp.get("orderId") || "";
  return (
    <main className="container-shell py-20 text-center">
      <div className="mx-auto max-w-lg card p-10">
        <div className="mx-auto h-14 w-14 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-2xl">!</div>
        <h1 className="mt-4 font-display text-3xl font-bold">Payment Failed</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Payment was cancelled or could not be verified. No duplicate confirmation was applied.</p>
        {orderId && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Order: <span className="font-mono">{orderId}</span></p>}
        <div className="mt-6 flex justify-center gap-3">
          <Link href={orderId ? `/checkout?orderId=${orderId}` : "/listings"} className="btn-primary">Try Again</Link>
          <Link href="/contact" className="btn-outline">Contact Support</Link>
        </div>
      </div>
    </main>
  );
}
export default function PaymentFail() { return <Suspense fallback={<main className="container-shell py-20">Loading...</main>}><Inner/></Suspense>; }

