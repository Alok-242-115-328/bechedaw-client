"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiPost } from "@/lib/api";
import { dashboardHrefFor, refreshSessionUser, roleLabel, useAuth } from "@/hooks/useAuth";
import type { User } from "@/types";

export function RoleSelectionModal() {
  const { user, loading, setUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState<"buyer" | "seller" | null>(null);
  const needs = !!user && ((user as any).roleSelected === false || ((user as any).needsRoleSelection === true && (user as any).roleSelected !== true));
  if (loading || !needs || pathname.startsWith("/login") || pathname.startsWith("/register") || pathname === "/auth/callback") return null;

  const choose = async (role: "buyer" | "seller") => {
    setBusy(role);
    try {
      const r = await apiPost<{ data?: User; user?: User } & Record<string, any>>("/api/auth/select-role", { role });
      const next = (r.data || r.user || r) as User;
      setUser({ ...next, needsRoleSelection: false, roleSelected: true } as any);
      await refreshSessionUser().catch(() => {});
      toast.success(role === "seller" ? "Seller role selected. Admin approval is pending." : "Buyer role selected.");
      router.replace(dashboardHrefFor(next));
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Could not save role");
    } finally { setBusy(null); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4">
      <div className="card w-full max-w-lg p-6" role="dialog" aria-modal="true" aria-label="Choose your role">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">One-time setup</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">Continue as Buyer or Seller?</h2>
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
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{busy ? `Saving ${roleLabel(busy)} role...` : "You can still apply to become a seller later from a buyer account."}</p>
      </div>
    </div>
  );
}
