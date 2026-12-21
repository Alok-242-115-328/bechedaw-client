"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiDelete, apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import toast from "react-hot-toast";
import Link from "next/link";

export default function SellerListingsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = () => apiGet<{data:any[]}>("/api/listings/mine").then(r=>setItems(r.data)).catch(()=>{});
  useEffect(()=>{ load(); },[]);

  const del = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    try { await apiDelete(`/api/listings/${id}`); toast.success("Deleted"); load(); } catch(e:any){ toast.error(e.message); }
  };
  const statusClass = (s:string) => s === "approved" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : s === "rejected" ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";

  return (
    <DashboardShell role="seller" title="My Listings">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">Your listings and their approval status.</p>
        <Link href="/dashboard/seller/listings/create" className="btn-primary">Create Listing</Link>
      </div>
      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Item</th><th className="p-3">Category</th><th className="p-3">Condition</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead>
          <tbody>
            {items.map(i=>(
              <tr key={i._id} className="border-t dark:border-slate-800">
                <td className="p-3"><div className="flex items-center gap-3">{i.images?.[0] ? <img src={i.images[0]} alt={i.title} className="h-12 w-12 rounded-lg object-cover border dark:border-slate-700" /> : <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800" />}<div><p className="font-medium">{i.title}</p><p className="text-xs text-slate-500">{i.location}</p></div></div></td>
                <td className="p-3">{i.category?.name || "-"}</td>
                <td className="p-3 capitalize">{i.condition}</td>
                <td className="p-3">{formatBDT(i.price || 0)}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${statusClass(i.status)}`}>{i.status}</span>{i.status === "rejected" && <p className="mt-1 max-w-56 text-xs text-red-600 dark:text-red-300">Rejected by admin. Update details before resubmitting; it is not live.</p>}</td>
                <td className="p-3"><Link href={`/dashboard/seller/listings/${i._id}/edit`} className="text-brand mr-3 font-medium">Edit</Link><button onClick={()=>del(i._id)} className="text-red-600 font-medium">Delete</button></td>
              </tr>
            ))}
            {!items.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No listings yet. <Link href="/dashboard/seller/listings/create" className="text-brand font-medium">Create one</Link>.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
