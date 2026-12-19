"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfilePhotoEditor } from "@/components/profile/ProfilePhotoEditor";
import { useAuth } from "@/hooks/useAuth";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";
import type { User } from "@/types";

export default function SellerProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", address: "", bio: "" });
  useEffect(()=>{ apiGet<{data:any}>("/api/users/me").then(r=>setForm({name:r.data.name||"",phone:r.data.phone||"",address:r.data.address||"",bio:r.data.bio||""})).catch(()=>{}); },[]);
  const save = async (e: React.FormEvent) => { e.preventDefault(); try { await apiPatch("/api/users/me", form); setUser({ ...(user || {}), ...form } as User); toast.success("Profile updated"); } catch(e:any){ toast.error(e.message); } };
  return (
    <DashboardShell role="seller" title="Profile Settings">
      <div className="space-y-6">
        <ProfilePhotoEditor user={user} />
        <form onSubmit={save} className="card p-6 max-w-2xl space-y-4">
          <div><label className="label">Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
          <div><label className="label">Address</label><input className="input" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
          <div><label className="label">Bio</label><textarea className="input min-h-24" value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} /></div>
          <button className="btn-primary">Save Changes</button>
        </form>
      </div>
    </DashboardShell>
  );
}
