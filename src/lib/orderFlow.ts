"use client";

export type FulfillmentStatus = "pending" | "confirmed" | "cancelled" | "refunded" | "shipped" | "delivered";

export type AdminContact = {
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar: string;
};

type OrderFlowEntry = {
  reviewed?: boolean;
  updatedAt?: string;
};

const FLOW_KEY = "bechedaw_order_flow_v1";
const FLOW_EVENT = "bechedaw:order-flow";
const REFRESH_EVENT = "bechedaw:orders-refresh";
const REFRESH_KEY = "bechedaw:orders-refresh";

export const ADMIN_CONTACT_FALLBACK: AdminContact = { name: "", email: "", phone: "", address: "", avatar: "" };

function readFlow(): Record<string, OrderFlowEntry> {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(FLOW_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeFlow(flow: Record<string, OrderFlowEntry>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FLOW_KEY, JSON.stringify(flow));
  window.dispatchEvent(new CustomEvent(FLOW_EVENT));
}

function patchFlow(id: string, patch: OrderFlowEntry) {
  if (!id) return;
  const flow = readFlow();
  writeFlow({ ...flow, [id]: { ...(flow[id] || {}), ...patch, updatedAt: new Date().toISOString() } });
}

export function refundAmountOf(order: any) {
  const value = Number(order?.refundedAmount ?? order?.refundAmount ?? order?.refund?.amount ?? 0);
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function isRefunded(order: any) {
  const status = String(order?.rawStatus ?? order?.status ?? "").toLowerCase();
  const refundStatus = String(order?.refundStatus ?? "").toLowerCase();
  const payment = String(order?.paymentStatus ?? order?.rawPaymentStatus ?? "").toLowerCase();
  return payment === "refunded" || refundStatus === "refunded" || status === "refunded" || refundAmountOf(order) > 0 || !!order?.refundedAt;
}

export function effectiveStatus(order: any): FulfillmentStatus {
  if (isRefunded(order)) return "refunded";
  const raw = String(order?.rawStatus || order?.status || "pending").toLowerCase();
  if (raw === "delivered" || raw === "completed") return "delivered";
  if (raw === "shipped") return "shipped";
  if (raw === "cancelled") return "cancelled";
  if (raw === "confirmed") return "confirmed";
  return "pending";
}

export function displayStatus(order: any): FulfillmentStatus {
  const status = effectiveStatus(order);
  if (status === "pending" && String(order?.paymentStatus || "").toLowerCase() === "paid") return "confirmed";
  return status;
}

export function isPaidOrder(order: any) {
  const payment = String(order?.paymentStatus ?? order?.rawPaymentStatus ?? "").toLowerCase();
  return payment === "paid" || payment === "success" || payment === "completed" || payment === "confirmed";
}

export function netAmount(order: any) {
  const amount = Number(order?.amount ?? order?.totalAmount ?? 0);
  return Math.max(0, (Number.isFinite(amount) ? amount : 0) - refundAmountOf(order));
}

export function cancelledByLabel(order: any) {
  const value = String(order?.cancelledBy || "").toLowerCase();
  if (value === "buyer") return "Buyer";
  if (value === "seller") return "Seller";
  return "User";
}

export function refundedRowClass(order: any) {
  return isRefunded(order) ? "border-l-2 border-orange-300 bg-orange-50/30 dark:border-orange-700 dark:bg-orange-950/10" : "dark:border-slate-800";
}

export function refundedCellClass(order: any) {
  return isRefunded(order) ? "ring-1 ring-inset ring-orange-200 dark:ring-orange-800/70" : "";
}


export function applyOrderFlow<T extends Record<string, any>>(order: T): T {
  if (!order) return order;
  const id = String((order as any)._id || "");
  const flow = id ? readFlow()[id] : undefined;
  return {
    ...order,
    status: displayStatus(order),
    rawStatus: (order as any).rawStatus || (order as any).status,
    shippedAt: (order as any).shippedAt || "",
    deliveredAt: (order as any).deliveredAt || "",
    reviewed: Boolean(flow?.reviewed || (order as any).reviewed),
  } as T;
}

export function markReviewed(id: string) { patchFlow(id, { reviewed: true }); }

export function orderSyncKey(order: any) {
  if (!order) return "";
  const admin = adminFromOrder(order);
  return [order._id, effectiveStatus(order), order.status, order.refundStatus, order.paymentStatus, order.shippedAt, order.deliveredAt, order.updatedAt, refundAmountOf(order), order.refundedAt, order.cancelledBy, admin.name, admin.email, admin.phone, admin.address, admin.avatar].join("|");
}

export function adminFromOrder(order: any): AdminContact {
  const value = order?.adminContact;
  if (!value || typeof value !== "object") return ADMIN_CONTACT_FALLBACK;
  return {
    name: String(value.name || ""),
    email: String(value.email || ""),
    phone: String(value.phone || ""),
    address: String(value.address || ""),
    avatar: String(value.avatar || value.photo || value.profileImage || ""),
  };
}

export function notifyOrdersRefresh() {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(REFRESH_KEY, `${Date.now()}-${Math.random()}`); } catch { }
  window.dispatchEvent(new CustomEvent(REFRESH_EVENT));
}

export function subscribeOrderData(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const onUpdate = () => listener();
  const onStorage = (event: StorageEvent) => { if (!event.key || event.key === FLOW_KEY || event.key === REFRESH_KEY) listener(); };
  window.addEventListener(FLOW_EVENT, onUpdate);
  window.addEventListener(REFRESH_EVENT, onUpdate);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(FLOW_EVENT, onUpdate);
    window.removeEventListener(REFRESH_EVENT, onUpdate);
    window.removeEventListener("storage", onStorage);
  };
}
