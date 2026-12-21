"use client";

export type FulfillmentStatus = "pending" | "confirmed" | "cancelled" | "shipped" | "delivered";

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

export function effectiveStatus(order: any): FulfillmentStatus {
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

export function isRefunded(order: any) {
  return String(order?.paymentStatus || "").toLowerCase() === "refunded" || Number(order?.refundAmount || 0) > 0 || !!order?.refundedAt;
}

export function netAmount(order: any) {
  const amount = Number(order?.amount ?? order?.totalAmount ?? 0);
  const refund = Number(order?.refundAmount ?? 0);
  return Math.max(0, amount - refund);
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
  return [order._id, effectiveStatus(order), order.paymentStatus, order.shippedAt, order.deliveredAt, order.updatedAt, order.refundAmount, order.refundedAt, admin.name, admin.email, admin.phone, admin.address, admin.avatar].join("|");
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
