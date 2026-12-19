"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminReviewsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = ()=>apiGet<{data:any[]}>("/api/reviews/admin/all").then(r=>setItems(r.data)).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const del = async (id:string) => { if(!confirm("Delete review?")) return; try { await apiDelete(`/api/reviews/${id}`); toast.success("Deleted"); load(); } catch(e:any){ toast.error(e.message);} };
  return (
    <DashboardShell role="admin" title="Reviews">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm"><thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-3">Listing</th><th className="p-3">Reviewer</th><th className="p-3">Rating</th><th className="p-3">Comment</th><th className="p-3">Action</th></tr></thead>
          <tbody>
            {items.map(r=>(<tr key={r._id} className="border-t"><td className="p-3">{r.listing?.title}</td><td className="p-3">{r.reviewer?.name}</td><td className="p-3">{r.rating}/5</td><td className="p-3">{r.comment}</td><td className="p-3"><button onClick={()=>del(r._id)} className="text-red-600">Delete</button></td></tr>))}
            {!items.length && <tr><td className="p-6 text-slate-500" colSpan={5}>No reviews.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
