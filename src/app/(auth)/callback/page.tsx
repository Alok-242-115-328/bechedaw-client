"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { dashboardHrefFor, normalizeUser, refreshSessionUser } from "@/hooks/useAuth";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function syncSession() {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const opts: RequestInit = { credentials: "include", cache: "no-store" };
        let res = await fetch("/api/auth/me", opts);
        if (!res.ok) res = await fetch(`${base}/api/users/me`, opts);
        if (!res.ok) throw new Error("Session not ready yet");
        const data = await res.json().catch(() => ({}));
        const user = normalizeUser(data?.data ?? data?.user ?? data);
        await refreshSessionUser().catch(() => {});
        if (!active) return;
        const next = user?.needsRoleSelection || user?.roleSelected === false ? "/dashboard/user?roleModal=1" : dashboardHrefFor(user);
        router.replace(next);
        router.refresh();
      } catch {
        if (active) setError("Google login session could not be verified.");
      }
    }
    syncSession();
    return () => { active = false; };
  }, [router]);

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm opacity-80">{error}</p>
        <Link href="/login" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium">Back to Login</Link>
      </div>
    );
  }

  return <div className="min-h-[60vh] flex items-center justify-center text-sm opacity-80">Signing you in...</div>;
}