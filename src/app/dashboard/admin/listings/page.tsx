"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminListingsPage() {
  const [items, setItems] = useState<any[]>([]);
  const load = ()=>apiGet<{data:any[]}>("/api/listings/admin/all").then(r=>setItems(r.data)).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const review = async (id:string, status:"approved"|"rejected") => { try{ await apiPatch(`/api/listings/${id}/review`, {status}); toast.success(`Listing ${status}`); load(); }catch(e:any){toast.error(e.message);} };
  const del = async (id:string) => { if(!confirm("Delete listing?")) return; try{ await apiDelete(`/api/listings/${id}`); toast.success("Deleted"); load(); }catch(e:any){toast.error(e.message);} };
  return (
    <DashboardShell role="admin" title="Listings Moderation">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-3">Title</th><th className="p-3">Seller</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {items.map(i=>(
              <tr key={i._id} className="border-t">
                <td className="p-3">{i.title}</td><td className="p-3">{i.seller?.name}</td><td className="p-3">{Number(i.price).toLocaleString()}</td><td className="p-3 capitalize">{i.status}</td>
                <td className="p-3 flex gap-2">
                  <button className="text-brand" onClick={()=>review(i._id,"approved")}>Approve</button>
                  <button className="text-amber-600" onClick={()=>review(i._id,"rejected")}>Reject</button>
                  <button className="text-red-600" onClick={()=>del(i._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td className="p-6 text-slate-500" colSpan={5}>No listings found.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

