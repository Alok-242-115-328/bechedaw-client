"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPost, imageFileToDataUrl } from "@/lib/api";
import toast from "react-hot-toast";
import { useSessionUser } from "@/hooks/useSessionUser";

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

export default function CreateListingPage() {
  const router = useRouter();
  const { user } = useSessionUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [form, setForm] = useState({ title:"", description:"", price:"", condition:"good", category:"", location:"", image:"", negotiable:false });
  useEffect(()=>{ apiGet<{data:any[]}>("/api/categories").then(r=>setCats(Array.isArray(r.data) && r.data.length ? r.data : FALLBACK_CATEGORIES)).catch(()=>setCats(FALLBACK_CATEGORIES)); },[]);
  const blocked = user?.role === "seller" && user.sellerStatus !== "approved";
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try { const data = await imageFileToDataUrl(f, 1024); setForm((p)=>({ ...p, image: data })); } catch { toast.error("Could not read image"); }
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    if (!Number.isFinite(price) || price < 0) return toast.error("price: Price must be a number");
    if (!form.category) return toast.error("category: Category is required");
    try {
      await apiPost("/api/listings", { ...form, price, images: form.image ? [form.image] : [] });
      toast.success("Listing created (pending approval)");
      router.push("/dashboard/seller/listings");
    } catch (e:any) { toast.error(e.message); }
  };
  return (
    <DashboardShell role="seller" title="Create Listing">
      {blocked ? <div className="card p-6 text-amber-700 dark:text-amber-300">Your seller account is pending approval. Listing creation is disabled.</div> : (
        <form onSubmit={submit} className="card p-6 grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Title" required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
          <input className="input" placeholder="Price" type="number" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
          <select className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required><option value="">Select category</option>{cats.map(c=><option key={c._id || c.slug || c.name} value={c._id || c.slug || c.name}>{c.name}</option>)}</select>
          <select className="input" value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>{["new","like-new","good","fair","used"].map(c=><option key={c} value={c}>{c}</option>)}</select>
          <input className="input" placeholder="Location" required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} />
          <div className="space-y-2">
            <input className="input" placeholder="Image URL (optional)" value={form.image.startsWith("data:") ? "" : form.image} onChange={e=>setForm({...form,image:e.target.value})} />
            <div className="flex items-center gap-2"><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} /><button type="button" className="btn-outline py-1.5 text-xs" onClick={()=>fileRef.current?.click()}>Pick from device</button>{form.image && <button type="button" className="text-xs text-slate-500 underline" onClick={()=>{setForm({...form,image:""}); if(fileRef.current) fileRef.current.value="";}}>Remove</button>}</div>
            {form.image && <img src={form.image} alt="Preview" className="h-28 w-full max-w-xs rounded-lg object-cover border dark:border-slate-700" />}
          </div>
          <textarea className="input md:col-span-2 min-h-28" placeholder="Description" required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.negotiable} onChange={e=>setForm({...form,negotiable:e.target.checked})} /> Negotiable</label>
          <div className="md:col-span-2"><button className="btn-primary">Create Listing</button></div>
        </form>
      )}
    </DashboardShell>
  );
}
