"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPost, apiDelete } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<any[]>([]);
  const [name, setName] = useState("");
  const load = ()=>apiGet<{data:any[]}>("/api/categories/admin/all").then(r=>setCats(r.data)).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const add = async (e:React.FormEvent) => { e.preventDefault(); try { await apiPost("/api/categories",{name}); setName(""); toast.success("Category created"); load(); } catch(e:any){ toast.error(e.message);} };
  const del = async (id:string) => { if(!confirm("Delete category?")) return; try { await apiDelete(`/api/categories/${id}`); toast.success("Deleted"); load(); } catch(e:any){ toast.error(e.message);} };
  return (
    <DashboardShell role="admin" title="Categories">
      <form onSubmit={add} className="card p-5 mb-6 flex gap-3 max-w-xl">
        <input className="input" placeholder="New category name" value={name} onChange={e=>setName(e.target.value)} required />
        <button className="btn-primary">Add</button>
      </form>
      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <table className="min-w-full text-sm"><thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-3">Name</th><th className="p-3">Slug</th><th className="p-3">Action</th></tr></thead>
          <tbody>
            {cats.map(c=>(<tr key={c._id} className="border-t"><td className="p-3">{c.name}</td><td className="p-3">{c.slug}</td><td className="p-3"><button onClick={()=>del(c._id)} className="text-red-600">Delete</button></td></tr>))}
            {!cats.length && <tr><td className="p-6 text-slate-500" colSpan={3}>No categories found.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
