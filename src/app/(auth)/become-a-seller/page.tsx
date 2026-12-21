"use client";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { apiPost, imageFileToDataUrl } from "@/lib/api";
import Link from "next/link";
import { useSessionUser } from "@/hooks/useSessionUser";
import { useRoleGuards } from "@/lib/roleGuards";

export default function BecomeSellerPage() {
  const { user } = useSessionUser();
  const { sellerBlocked, guardSellerAction } = useRoleGuards();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ shopName: "", phone: "", address: "", nidNumber: "", nidPhoto: "", reason: "" });
  const pickNid = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try { const data = await imageFileToDataUrl(f, 1024); setForm((p) => ({ ...p, nidPhoto: data })); } catch { toast.error("Could not read image"); }
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardSellerAction()) return;
    setLoading(true);
    try {
      await apiPost("/api/seller-applications", { ...form, nidOrIdNumber: form.nidNumber });
      toast.success("Application submitted. Status: pending admin approval.");
      setForm({ shopName: "", phone: "", address: "", nidNumber: "", nidPhoto: "", reason: "" });
    } catch (e: any) { toast.error(e.message || "Please login first and try again."); }
    finally { setLoading(false); }
  };
  return (
    <main className="container-shell py-16">
      <div className="mx-auto max-w-2xl card p-8">
        <h1 className="font-display text-3xl font-bold">Become a Seller</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Apply to sell on Bechedaw. Admin approval is required before you can create listings.</p>
        {user?.sellerStatus === "pending" && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-200">Your seller application is pending admin review.</div>}
        {user?.sellerStatus === "rejected" && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:border-red-900 dark:text-red-200">Your previous application was rejected. You can submit a new one.</div>}
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Shop / Seller name</label><input className="input" required value={form.shopName} onChange={e=>setForm({...form,shopName:e.target.value})} /></div>
          <div><label className="label">Phone</label><input className="input" required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
          <div><label className="label">NID/ID number (optional)</label><input className="input" value={form.nidNumber} onChange={e=>setForm({...form,nidNumber:e.target.value})} /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><input className="input" required value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
          <div className="sm:col-span-2 space-y-2">
            <label className="label">NID / ID card photo (optional)</label>
            <input className="input" placeholder="Image URL (https://...)" value={form.nidPhoto.startsWith("data:") ? "" : form.nidPhoto} onChange={e=>setForm({...form,nidPhoto:e.target.value})} />
            <div className="flex items-center gap-2">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickNid} />
              <button type="button" className="btn-outline py-1.5 text-xs" onClick={()=>fileRef.current?.click()}>Pick from device</button>
              {form.nidPhoto && <button type="button" className="text-xs text-slate-500 underline" onClick={()=>{setForm({...form,nidPhoto:""}); if(fileRef.current) fileRef.current.value="";}}>Remove</button>}
            </div>
            {form.nidPhoto && <img src={form.nidPhoto} alt="NID preview" className="h-28 max-w-xs rounded-lg border object-cover dark:border-slate-700" />}
          </div>
          <div className="sm:col-span-2"><label className="label">Why do you want to sell on Bechedaw?</label><textarea className="input min-h-28" required value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} /></div>
          <div className="sm:col-span-2 flex gap-3">
            <button disabled={loading} onClick={(e) => { if (guardSellerAction(e)) return; }} aria-disabled={sellerBlocked} className={`btn-primary ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}>{loading?"Submitting...":"Submit Application"}</button>
            <Link href="/register?intent=sell" onClick={(e) => { if (guardSellerAction(e)) return; }} aria-disabled={sellerBlocked} className={`btn-outline ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}>Create seller account</Link>
          </div>
        </form>
      </div>
    </main>
  );
}
