"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { dashboardHrefFor, normalizeUser, refreshSessionUser, useAuth } from "@/hooks/useAuth";
import { getToken } from "@/lib/auth-client";
import { apiPost } from "@/lib/api";
import toast from "react-hot-toast";
import type { User } from "@/types";

function tokenHeader(): Record<string,string> {
  if (typeof window === "undefined") return {};
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

function CallbackInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { setUser } = useAuth();
  const [user, setLocalUser] = useState<User | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<"buyer" | "seller" | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const next = sp.get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "";
      for (let i = 0; i < 8; i++) {
        try { await refreshSessionUser(); } catch {}
        try {
          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api/users/me", { credentials: "include", cache: "no-store", headers: tokenHeader() });
          const data = await res.json().catch(() => ({}));
          const u = data?.data ? normalizeUser(data.data) : null;
          if (u && alive) {
            setLocalUser(u);
            const needs = (u as any).roleSelected === false || ((u as any).needsRoleSelection === true && (u as any).roleSelected !== true);
            if (needs) return; // show one-time modal
            router.replace(safeNext || dashboardHrefFor(u) || "/");
            router.refresh();
            return;
          }
        } catch {}
        await new Promise((r) => setTimeout(r, 400));
        if (!alive) return;
      }
      if (alive) setFailed(true);
    })();
    return () => { alive = false; };
  }, [router, sp]);

  const choose = async (role: "buyer" | "seller") => {
    setBusy(role);
    try {
      const r = await apiPost<{ data?: User; user?: User } & Record<string, any>>("/api/auth/select-role", { role });
      const nextUser = (r.data || r.user || r) as User;
      setUser({ ...nextUser, needsRoleSelection: false, roleSelected: true } as any);
      await refreshSessionUser().catch(() => {});
      toast.success(role === "seller" ? "Seller role selected. Admin approval is pending." : "Buyer role selected.");
      router.replace(dashboardHrefFor(nextUser) || (role === "seller" ? "/dashboard/seller" : "/dashboard/user"));
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Could not save role");
    } finally { setBusy(null); }
  };

  const needs = !!user && ((user as any).roleSelected === false || ((user as any).needsRoleSelection === true && (user as any).roleSelected !== true));

  if (needs) {
    return (
      <main className="container-shell py-16">
        <div className="mx-auto max-w-lg card p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">One-time setup</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">Continue as Buyer or Seller?</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Choose how you want to start on Bechedaw. This appears once for your Google account.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button type="button" disabled={!!busy} onClick={() => choose("buyer")} className="rounded-xl border border-slate-200 p-4 text-left hover:border-brand/50 hover:bg-brand-light/40 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">Buyer</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Browse and buy pre-owned items right away.</p>
            </button>
            <button type="button" disabled={!!busy} onClick={() => choose("seller")} className="rounded-xl border border-slate-200 p-4 text-left hover:border-brand/50 hover:bg-brand-light/40 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">Seller</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Start as <b>pending</b> until admin approves your seller access.</p>
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{busy ? `Saving ${busy} role...` : "You can still apply to become a seller later from a buyer account."}</p>
        </div>
      </main>
    );
  }

  if (failed) {
    return <main className="container-shell py-16"><div className="mx-auto max-w-md card p-8 text-center"><h1 className="font-display text-2xl font-bold">Sign-in not finished</h1><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">We couldn't confirm your session yet.</p><Link href="/login" className="btn-primary mt-5">Back to login</Link></div></main>;
  }

  return <main className="container-shell py-16"><div className="mx-auto max-w-md card p-8 text-center"><h1 className="font-display text-2xl font-bold">Signing you in...</h1><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Please wait while we finish your Google sign-in.</p></div></main>;
}

export default function AuthCallbackPage() {
  return <Suspense fallback={<main className="container-shell py-16"><div className="mx-auto max-w-md card p-8 text-center">Signing you in...</div></main>}><CallbackInner /></Suspense>;
}
