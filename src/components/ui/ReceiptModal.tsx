"use client";
import { useEffect, useState } from "react";
import { Copy, Check, X } from "lucide-react";
import { apiGet } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { formatBDT } from "@/lib/utils";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { applyOrderFlow, cancelledByLabel, effectiveStatus, isRefunded, netAmount, refundAmountOf, subscribeOrderData } from "@/lib/orderFlow";

export type StatusContext = "admin" | "buyer" | "seller-purchases" | "seller-sales";

export function orderStatusLabel(value?: string, context: StatusContext = "admin") {
  const status = String(value || "pending").toLowerCase();
  if (status === "confirmed") return "Confirmed";
  if (status === "shipped") return "Shipped";
  if (status === "delivered" || status === "Delivered") return context === "seller-sales" ? "Delivered" : "delivered";
  if (status === "cancelled") return "Cancelled";
  if (status === "refunded") return "Refunded";
  return "Pending";
}

export function fulfillmentCopy(value?: string) {
  const status = String(value || "pending").toLowerCase();
  if (status === "shipped") return "Seller shipped the product";
  if (status === "delivered" || status === "Delivered") return "Buyer received the product";
  return "";
}

function DateTimeLine({ value }: { value?: string }) {
  const d = value ? new Date(value) : null;
  const valid = d && !Number.isNaN(d.getTime());
  return (
    <div className="rounded-xl border border-emerald-100 px-4 py-3 text-sm dark:border-emerald-900/40">
      <span className="text-slate-500 dark:text-slate-400">Date &amp; Time: </span>
      <span className="font-semibold text-slate-900 dark:text-white">{valid ? `${d.toLocaleDateString()} · ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "—"}</span>
    </div>
  );
}

function person(value: any) {
  return value && typeof value === "object" ? value : {};
}

function personId(value: any) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
}

function photoOf(value: any) {
  return String(value?.photo || value?.avatar || value?.profileImage || "");
}

function Party({ label, person }: { label: string; person: any }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
      <UserAvatar user={person} size="lg" />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">{label}</p>
        <p className="truncate font-semibold text-slate-900 dark:text-white">{person?.name || "—"}</p>
        <p className="truncate text-sm text-slate-600 dark:text-slate-300">{person?.email || "—"}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">Phone: {person?.phone || person?.number || "—"}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">Address: {person?.address || "—"}</p>
      </div>
    </div>
  );
}

export function ReceiptModal({ order, onClose, syncKey, statusContext = "admin" }: { order: any | null; onClose: () => void; syncKey?: string; statusContext?: StatusContext }) {
  const { user } = useAuth();
  const [detail, setDetail] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!order?._id) return;
    let alive = true;
    const load = () => {
      setDetail(applyOrderFlow(order));
      apiGet<{ data: any }>(`/api/orders/${order._id}`).then((r) => { if (alive) setDetail(applyOrderFlow(r.data)); }).catch(() => { if (alive) setDetail(applyOrderFlow(order)); });
    };
    load();
    const unsubscribe = subscribeOrderData(load);
    return () => { alive = false; unsubscribe(); };
  }, [order?._id, syncKey]);

  useEffect(() => {
    if (!order || user?.role !== "admin") return;
    apiGet<{ data: any[] }>("/api/users").then((r) => setUsers(Array.isArray(r.data) ? r.data : [])).catch(() => setUsers([]));
  }, [order, user?.role]);

  useEffect(() => {
    if (!order) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [order, onClose]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!order) return null;
  const live = applyOrderFlow(detail || order);
  const current = orderStatusLabel(live.status, statusContext);
  const deliveryCopy = fulfillmentCopy(live.status);
  const paymentStatus = String(live.paymentStatus || "unpaid").toLowerCase();
  const paid = paymentStatus === "paid";
  const refunded = isRefunded(live);
  const cancelled = effectiveStatus(live) === "cancelled";
  const txId = String(live?.transactionId || order.transactionId || "");
  const amount = Number(live?.amount ?? live?.totalAmount ?? order.amount ?? 0);
  const refundAmount = refundAmountOf(live);
  const net = netAmount(live);
  const listing = person(live?.listing || order.listing);
  const image = String(listing.images?.[0] || listing.image || "");
  const baseBuyer = person(live?.buyer || order.buyer);
  const baseSeller = person(live?.seller || order.seller);
  const currentId = personId(user);
  const enrich = (value: any) => {
    const base = person(value);
    const id = personId(value);
    const email = String(base.email || "").toLowerCase();
    const found = users.find((u: any) => (id && personId(u) === id) || (email && String(u.email || "").toLowerCase() === email));
    const self = id && id === currentId ? user : null;
    return { ...base, ...person(found), ...person(self) };
  };
  const enrichedBuyer = enrich(baseBuyer);
  const enrichedSeller = enrich(baseSeller);
  const buyer = { ...enrichedBuyer, address: enrichedBuyer.address || live?.shippingAddress || order.shippingAddress };
  const seller = { ...enrichedSeller, photo: enrichedSeller.photo || photoOf(listing.seller), avatar: enrichedSeller.avatar || photoOf(listing.seller) };

  const copyTransactionId = async () => {
    if (!txId) return;
    try {
      await navigator.clipboard.writeText(txId);
      setCopied(true);
    } catch {
      const input = document.createElement("textarea");
      input.value = txId;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-slate-900" role="dialog" aria-modal="true" aria-label="Receipt">
        <div className="flex items-center justify-between bg-emerald-600 px-6 py-4 text-white">
          <div>
            <h2 className="font-display text-xl font-bold">Receipt</h2>
            <p className="text-xs text-emerald-50/90">Order #{String(order._id || "").slice(-8).toUpperCase()}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 transition hover:bg-white/15" aria-label="Close receipt"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-5 p-6">
          <DateTimeLine value={live?.createdAt || order.createdAt || live?.updatedAt || order.updatedAt} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Party label="Buyer" person={buyer} />
            <Party label="Seller" person={seller} />
          </div>

          <div className="rounded-xl border border-emerald-100 p-4 dark:border-emerald-900/40">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Purchased item</p>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                {image ? <img src={image} alt={listing.title || "Purchased product"} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No image</div>}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white">{listing.title || "Purchased product"}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{formatBDT(listing.price ?? amount)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-300">Payment status</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${refunded ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200" : paid ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200"}`}>{refunded ? "Refunded" : paid ? "Paid" : "Pending"}</span>
            </div>
            {(paid || refunded) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-3 dark:border-emerald-900/40">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Transaction ID</p>
                  <p className="break-all font-mono text-xs font-semibold text-slate-900 dark:text-white">{txId || "—"}</p>
                </div>
                <button type="button" onClick={copyTransactionId} disabled={!txId} className="btn-outline px-3 py-2 text-xs disabled:opacity-50">
                  {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy</>}
                </button>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-emerald-100 pt-3 dark:border-emerald-900/40">
              <span className="text-sm text-slate-600 dark:text-slate-300">Total amount</span>
              <span className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{formatBDT(refunded ? net : amount)}</span>
            </div>
            {refunded && (
              <p className="mt-2 rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs font-medium text-orange-700 dark:border-orange-800/70 dark:bg-orange-950/20 dark:text-orange-200">Admin sent the money to the buyer as a refund</p>
            )}
            {refunded && (
              <p className="mt-1 text-right text-xs font-semibold text-orange-600 dark:text-orange-300">Refunded {formatBDT(refundAmount)}</p>
            )}
            {cancelled && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/20 dark:text-amber-200">Cancelled by {cancelledByLabel(live)}</p>
            )}
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">Order Status</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{current}</span>
            </div>
            <p className="mt-1 text-right text-xs font-medium text-emerald-700 dark:text-emerald-300">{deliveryCopy || "—"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
