"use client";
import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiPost, imageFileToDataUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { APP_URL } from "@/lib/config";

function RegisterInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", address: "", photo: "",
    intent: (sp.get("intent") === "sell" ? "sell" : "buy") as "buy" | "sell",
  });

  const onPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try { const data = await imageFileToDataUrl(f, 512); setPhotoPreview(data); setForm((p)=>({ ...p, photo: data })); } catch { toast.error("Could not read image"); }
  };
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || form.password.length < 6) {
      toast.error("Password needs 6+ chars, 1 uppercase, 1 lowercase"); return;
    }
    setLoading(true);
    try {
      await apiPost("/api/users/register", { ...form, photo: form.photo || undefined, avatar: form.photo || undefined });
      toast.success(form.intent === "sell" ? "Account created. Seller status: pending approval." : "Account created. You can log in now.");
      router.push("/login");
    } catch (err: any) { toast.error(err.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const google = async () => {
    try { await authClient.signIn.social({ provider: "google", callbackURL: "https://bechedaw-client-ruby.vercel.app/dashboard/user", }); }
    catch (e: any) { toast.error(e.message || "Google sign-in failed"); }
  };

  return (
    <main className="container-shell py-16">
      <div className="mx-auto max-w-lg card p-8">
        <h1 className="font-display text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Choose Buy or Sell. Sellers require admin approval before listing.</p>
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(["buy","sell"] as const).map((v) => (
            <button key={v} type="button" onClick={()=>setForm({...form,intent:v})} className={`rounded-lg px-4 py-2 text-sm font-semibold ${form.intent===v?"bg-white shadow text-brand dark:bg-slate-900":"text-slate-600 dark:text-slate-300"}`}>
              {v === "buy" ? "Buy" : "Sell"}
            </button>
          ))}
        </div>
        <button type="button" onClick={google} className="btn-outline mt-5 w-full">Continue with Google</button>
        <div className="my-4 flex items-center gap-3 text-xs text-slate-400"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div><label className="label">Full name</label><input className="input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
          <div><label className="label">Password</label><input className="input" type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /><p className="mt-1 text-xs text-slate-500">Min 6 chars, 1 uppercase, 1 lowercase.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Phone (optional)</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
            <div><label className="label">Address (optional)</label><input className="input" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
          </div>
          <div>
            <label className="label">Profile photo (optional)</label>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-full bg-slate-100 border overflow-hidden flex items-center justify-center text-xs text-slate-500 dark:bg-slate-800 dark:border-slate-700">{(photoPreview || form.photo) ? <img src={photoPreview || form.photo} alt="Preview" className="h-full w-full object-cover" /> : "Photo"}</div>
              <div className="flex-1 space-y-2">
                <input className="input" placeholder="Image URL (https://...)" value={form.photo.startsWith("data:") ? "" : form.photo} onChange={e=>{ setForm({...form,photo:e.target.value}); setPhotoPreview(""); }} />
                <div className="flex gap-2"><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhotoFile} /><button type="button" className="btn-outline py-1.5 text-xs" onClick={()=>fileRef.current?.click()}>Pick from device</button>{(form.photo||photoPreview) && <button type="button" className="text-xs text-slate-500 underline" onClick={()=>{setForm({...form,photo:""}); setPhotoPreview(""); if(fileRef.current) fileRef.current.value="";}}>Remove</button>}</div>
              </div>
            </div>
          </div>
          {form.intent === "sell" && <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-200">Seller accounts start as <b>pending</b>. You can complete your seller application after login.</div>}
          <button disabled={loading} className="btn-primary w-full">{loading ? "Creating account..." : "Register"}</button>
        </form>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Already have an account? <Link href="/login" className="text-brand font-semibold hover:underline">Login</Link></p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<main className="container-shell py-16">Loading...</main>}><RegisterInner /></Suspense>;
}
