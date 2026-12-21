"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Copy } from "lucide-react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { fulfillmentCopy, orderStatusLabel } from "@/components/ui/ReceiptModal";
import { AdminContact, displayStatus, isRefunded, markReviewed, notifyOrdersRefresh } from "@/lib/orderFlow";

function valueOrNotProvided(value?: string) {
  return value ? value : "Not provided";
}

function statusClasses(status: string) {
  if (status === "confirmed" || status === "delivered") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
  if (status === "shipped") return "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300";
  return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
}

function CancelledBadge({ order, admin }: { order: any; admin: AdminContact }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const r = btnRef.current?.getBoundingClientRect();
      if (!r) return;
      const width = 288;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
      const top = Math.min(window.innerHeight - 240, r.bottom + 8);
      setPos({ top, left });
    };
    place();
    const onDoc = (event: MouseEvent) => {
      const target = event.target as Node;
      if (btnRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const paid = String(order?.paymentStatus || "").toLowerCase() === "paid";
  const copyPhone = async () => {
    if (!admin.phone) return;
    try {
      await navigator.clipboard.writeText(admin.phone);
    } catch {
      const input = document.createElement("textarea");
      input.value = admin.phone;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="min-w-[110px]">
      <button ref={btnRef} type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300">
        Cancelled <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div ref={popRef} style={{ position: "fixed", top: pos.top, left: pos.left, width: 288, zIndex: 80 }} className="rounded-xl border border-red-200 bg-white p-3 text-left shadow-xl dark:border-red-900/40 dark:bg-slate-900">
          <p className="text-xs font-semibold text-red-700 dark:text-red-300">Contact to your admin</p>
          <div className="mt-2 flex items-center gap-2">
            <UserAvatar user={admin} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">Name: {valueOrNotProvided(admin.name)}</p>
              <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">Email: {valueOrNotProvided(admin.email)}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="min-w-0 truncate">Phone: <span className="font-medium text-slate-900 dark:text-white">{valueOrNotProvided(admin.phone)}</span></span>
            <button type="button" onClick={copyPhone} disabled={!admin.phone} className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">{copied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy</>}</button>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">Address: <span className="font-medium text-slate-900 dark:text-white">{valueOrNotProvided(admin.address)}</span></p>
          <p className="mt-2 text-[11px] leading-relaxed text-red-700 dark:text-red-300">{paid ? "The seller cancelled your order - don't worry, your payment goes to your admin, not the seller. Please contact your admin." : "The seller cancelled this order. Please contact your admin if you need help."}</p>
        </div>, document.body)}
    </div>
  );
}

export function PurchaseStatusCell({ order, admin, onReceive, onCancel }: { order: any; admin: AdminContact; onReceive: (id: string) => void; onCancel: (id: string) => void }) {
  const status = displayStatus(order);
  const refunded = isRefunded(order);
  const paid = String(order?.paymentStatus || "").toLowerCase() === "paid";
  const canCancel = paid && !refunded && status !== "delivered" && status !== "cancelled";

  return (
    <div className="min-w-[170px]">
      <div className="flex flex-wrap items-center gap-2">
        {status === "cancelled" ? <CancelledBadge order={order} admin={admin} /> : (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses(status)}`}>{orderStatusLabel(status)}</span>
        )}
        {status === "shipped" && (
          <>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <button type="button" onClick={() => onReceive(String(order._id))} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600">Received</button>
          </>
        )}
        {status === "cancelled" && (
          <select className="input w-[112px] py-1 text-xs" value="cancelled" disabled aria-label="Order status">
            <option value="cancelled">Cancelled</option>
          </select>
        )}
        {status !== "delivered" && status !== "cancelled" && !refunded && (
          <button type="button" onClick={() => canCancel && onCancel(String(order._id))} disabled={!canCancel} className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${canCancel ? "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600" : "cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>Cancel</button>
        )}
      </div>
      {status === "shipped" && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{fulfillmentCopy(status)}</p>}
      {status === "delivered" && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{fulfillmentCopy(status)}</p>}
      {status === "delivered" && !order?.reviewed && String(order?.listing?._id || order?.listing || order?.listingId || "") && (
        <Link href={`/listings/${String(order?.listing?._id || order?.listing || order?.listingId || "")}#reviews`} onClick={() => { markReviewed(String(order._id)); notifyOrdersRefresh(); }} className="mt-1 inline-flex rounded-lg border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/30">Review</Link>
      )}
      {refunded && <p className="mt-1 text-[11px] font-semibold text-orange-600 dark:text-orange-300">Refunded</p>}
    </div>
  );
}
