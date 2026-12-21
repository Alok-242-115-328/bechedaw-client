"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

export default function UserOrderDetail() {
  const { id } = useParams<{id:string}>();
  const [order, setOrder] = useState<any>(null);
  useEffect(()=>{ apiGet<{data:any}>(`/api/orders/${id}`).then(r=>setOrder(r.data)).catch(()=>{}); },[id]);
  return (
    <DashboardShell role="user" title="Order Details">
      <div className="card p-6 space-y-2 text-sm">
        {!order ? <p>Order not found or loading...</p> : (<>
          <div><span className="text-slate-500">Order ID:</span> <span className="font-mono">{order._id}</span></div>
          <div><span className="text-slate-500">Item:</span> {order.listing?.title}</div>
          <div><span className="text-slate-500">Amount:</span> {formatBDT(order.amount)}</div>
          <div><span className="text-slate-500">Status:</span> <span className="capitalize">{order.status}</span></div>
          <div><span className="text-slate-500">Payment:</span> <span className="capitalize">{order.paymentStatus}</span></div>
        </>)}
      </div>
    </DashboardShell>
  );
}