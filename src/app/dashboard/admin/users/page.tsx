"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const load = ()=>apiGet<{data:any[]}>("/api/users").then(r=>setUsers(r.data)).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const update = async (id:string, payload:any) => { try { await apiPatch(`/api/users/${id}`, payload); toast.success("User updated"); load(); } catch(e:any){ toast.error(e.message);} };
  return (
    <DashboardShell role="admin" title="Users & Sellers">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Seller Status</th><th className="p-3">Blocked</th><th className="p-3">Action</th></tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u._id} className="border-t">
                <td className="p-3">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3 capitalize">{u.role}</td><td className="p-3 capitalize">{u.sellerStatus}</td><td className="p-3">{u.isBlocked?"Yes":"No"}</td>
                <td className="p-3 flex gap-2">
                  <button className="text-brand" onClick={()=>update(u._id,{role:"seller", sellerStatus:"approved"})}>Approve Seller</button>
                  <button className="text-red-600" onClick={()=>update(u._id,{isBlocked: !u.isBlocked})}>{u.isBlocked?"Unblock":"Block"}</button>
                </td>
              </tr>
            ))}
            {!users.length && <tr><td className="p-6 text-slate-500" colSpan={6}>No users found (admin auth required).</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
