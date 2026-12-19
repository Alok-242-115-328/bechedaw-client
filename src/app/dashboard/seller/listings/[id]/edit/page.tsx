"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch, imageFileToDataUrl } from "@/lib/api";
import toast from "react-hot-toast";

const FALLBACK_CATEGORIES = [
  { _id: "665f00000000000000000001", name: "Electronics" },
  { _id: "665f00000000000000000002", name: "Furniture" },
  { _id: "665f00000000000000000003", name: "Clothing" },
  { _id: "665f00000000000000000004", name: "Books" },
  { _id: "665f00000000000000000005", name: "Vehicles" },
  { _id: "665f00000000000000000006", name: "Home & Garden" },
  { _id: "665f00000000000000000007", name: "Sports & Outdoors" },
  { _id: "665f00000000000000000008", name: "Other" },
];

export default function EditListingPage() {
  const { id } = useParams<{id:string}>();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [form, setForm] = useState<any>(null);
  useEffect(()=>{ apiGet<{data:any[]}>("/api/categories").then(r=>setCats(Array.isArray(r.data) && r.data.length ? r.data : FALLBACK_CATEGORIES)).catch(()=>setCats(FALLBACK_CATEGORIES)); apiGet<{data:any}>(`/api/listings/mine/${id}`).then(r=>{ const d=r.data; setForm({ title:d.title, description:d.description, price:String(d.price), condition:d.condition, category:d.category?._id||d.category||"", location:d.location, image:d.images?.[0]||"", negotiable:!!d.negotiable, status:d.status }); }).catch(()=>setForm(null)); },[id]);
  if (!form) return <DashboardShell role="seller" title="Edit Listing"><div className="card p-6">Loading...</div></DashboardShell>;
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try { const data = await imageFileToDataUrl(f, 1024); setForm((p:any)=>({ ...p, image: data })); } catch { toast.error("Could not read image"); }
  };
  const save = async (e:React.FormEvent) => { e.preventDefault(); try { const { status, ...editable } = form; await apiPatch(`/api/listings/${id}`, { ...editable, price:Number(form.price), images: form.image ? [form.image] : [] }); toast.success("Listing updated"); router.push("/dashboard/seller/listings"); } catch(e:any){ toast.error(e.message);} };
  return (
    <DashboardShell role="seller" title="Edit Listing">
      {form.status === "rejected" && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"><b>Rejected.</b> This listing is not live. Update the details and save to resubmit for admin review; it will not be shown as approved.</div>}
      {form.status === "approved" && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">This listing is live. Saving changes keeps it active where supported by the API.</div>}
      <form onSubmit={save} className="card p-6 grid gap-4 md:grid-cols-2">
        <input className="input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
        <input className="input" type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required />
        <select className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required><option value="">Select category</option>{cats.map(c=><option key={c._id || c.slug || c.name} value={c._id || c.slug || c.name}>{c.name}</option>)}</select>
        <select className="input" value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>{["new","like-new","good","fair","used"].map(c=><option key={c} value={c}>{c}</option>)}</select>
        <input className="input" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} required />
        <div className="space-y-2">
          <input className="input" value={form.image.startsWith("data:") ? "" : form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="Image URL" />
          <div className="flex items-center gap-2"><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} /><button type="button" className="btn-outline py-1.5 text-xs" onClick={()=>fileRef.current?.click()}>Pick from device</button>{form.image && <button type="button" className="text-xs text-slate-500 underline" onClick={()=>{setForm({...form,image:""}); if(fileRef.current) fileRef.current.value="";}}>Remove</button>}</div>
          {form.image && <img src={form.image} alt="Preview" className="h-28 w-full max-w-xs rounded-lg object-cover border dark:border-slate-700" />}
        </div>
        <textarea className="input md:col-span-2 min-h-28" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.negotiable} onChange={e=>setForm({...form,negotiable:e.target.checked})} /> Negotiable</label>
        <div className="md:col-span-2"><button className="btn-primary">Save Changes</button></div>
      </form>
    </DashboardShell>
  );
}