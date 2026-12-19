"use client";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiPatch, imageFileToDataUrl } from "@/lib/api";
import { notifyOrdersRefresh } from "@/lib/orderFlow";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { User } from "@/types";

export function ProfilePhotoEditor({ user }: { user: User | null }) {
  const { setUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [url, setUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const photo = preview || url || user?.photo || user?.avatar || "";

  const choose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try { setPreview(await imageFileToDataUrl(f, 512)); } catch { toast.error("Could not read image"); }
  };

  const save = async () => {
    const next = preview || url.trim();
    if (!next) return toast.error("Choose a photo or paste an image URL");
    setSaving(true);
    try {
      const res = await apiPatch<{ data?: any; user?: any }>("/api/users/me", { photo: next, avatar: next });
      const saved = (res as any)?.data || (res as any)?.user || {};
      const finalPhoto = saved.photo || saved.avatar || next;
      setUser({ ...(user || {}), ...saved, photo: finalPhoto, avatar: finalPhoto } as User);
      setPreview(""); setUrl(""); if (inputRef.current) inputRef.current.value = "";
      notifyOrdersRefresh();
      toast.success("Profile photo updated");
    } catch (e: any) { toast.error(e?.message || "Could not update profile photo"); }
    finally { setSaving(false); }
  };

  return (
    <section className="card p-6 max-w-2xl">
      <h2 className="font-semibold text-slate-900 dark:text-white">Profile Photo</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use a photo URL or pick from your device.</p>
      <div className="mt-4 flex flex-wrap items-start gap-4">
        <UserAvatar user={{ ...(user || {}), photo, avatar: photo }} size="lg" />
        <div className="flex-1 min-w-[220px] space-y-3">
          <input ref={inputRef} type="file" accept="image/*" onChange={choose} className="hidden" />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline py-2" onClick={() => inputRef.current?.click()}>Pick from device</button>
            <button type="button" className="btn-primary py-2" disabled={saving || (!preview && !url.trim())} onClick={save}>{saving ? "Saving..." : "Save photo"}</button>
          </div>
          <input className="input" placeholder="Or paste image URL (https://...)" value={url} onChange={(e) => { setUrl(e.target.value); if (e.target.value) setPreview(""); }} />
          <p className="text-xs text-slate-500 dark:text-slate-400">JPG/PNG/WebP, up to 5MB. Device photo is resized before save.</p>
        </div>
      </div>
    </section>
  );
}
