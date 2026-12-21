"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import toast from "react-hot-toast";

function CheckoutInner() {
  const { listingId } = useParams<{ listingId: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const orderId = sp.get("orderId") || "";
  const [order, setOrder] = useState<any>(null);
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (orderId) setOrder((await apiGet<{data:any}>(`/api/orders/${orderId}`)).data);
        if (listingId) setListing((await apiGet<{data:any}>(`/api/listings/${listingId}`)).data);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    })();
  }, [orderId, listingId]);

  const payWithStripe = async () => {
    if (!orderId) { toast.error("Create order from listing first."); return; }
    setPaying(true);
    try {
      const init = await apiPost<{data?:{url?:string; checkoutUrl?:string}; url?:string; checkoutUrl?:string}>("/api/payments/initiate", { orderId, method: "stripe" });
      const url = init?.data?.url || init?.data?.checkoutUrl || (init as any)?.url || (init as any)?.checkoutUrl;
      if (!url || String(url).includes("PAYMENT_GATEWAY_PLACEHOLDER")) throw new Error("Stripe checkout URL missing");
      window.location.href = String(url);
      return;
    } catch (e:any) {
      toast.error(e?.message || "Payment initiation failed");
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <main className="container-shell py-16">Loading...</main>;
  return (
    <main className="container-shell py-12">
      <div className="max-w-2xl card p-8">
        <h1 className="font-display text-3xl font-bold">Checkout</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Server-side amount is used. Payment is verified before confirming.</p>
        <div className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Listing</span><span>{listing?.title || order?.listing?.title || listingId}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Order ID</span><span className="font-mono">{order?._id || "Create order from listing page"}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-bold">{formatBDT(order?.amount ?? listing?.price ?? 0)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Payment status</span><span className="capitalize">{order?.paymentStatus || "unpaid"}</span></div>
        </div>
        <div className="mt-6">
          <label className="label">Payment method</label>
          <div className="mt-3 space-y-3">
            <button type="button" disabled={paying || order?.paymentStatus === "paid" || !orderId} onClick={payWithStripe} className="flex w-full items-center justify-between rounded-xl border border-brand/40 bg-brand-light/30 p-4 text-left transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-60 dark:border-brand/30 dark:bg-brand/10">
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-lg font-bold text-green-700 dark:bg-green-900/40 dark:text-green-300">✓</span>
                <span>
                  <span className="block font-semibold text-slate-900 dark:text-white">Stripe <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700 dark:bg-green-900/40 dark:text-green-300">Active</span></span>
                  <span className="block text-xs text-slate-600 dark:text-slate-300">Pay securely with your card.</span>
                </span>
              </span>
              <span className="text-sm font-semibold text-brand">{order?.paymentStatus === "paid" ? "Already Paid" : !orderId ? "Open from Buy Now" : paying ? "Redirecting..." : "Pay with Stripe →"}</span>
            </button>
            <button type="button" onClick={() => toast("SSLCommerz is currently under building. Please use Stripe.")} className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              <span className="font-semibold text-slate-700 dark:text-slate-200">SSLCommerz</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Under building</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
export default function CheckoutPage() { return <Suspense fallback={<main className="container-shell py-16">Loading...</main>}><CheckoutInner/></Suspense>; }
