"use client";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { canAccessDashboard, dashboardHrefFor, useAuth } from "@/hooks/useAuth";
import type { DashboardRole } from "@/types";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";

export function DashboardShell({ role, title, children }: { role: DashboardRole; title: string; children: ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (!canAccessDashboard(user, role)) router.replace(dashboardHrefFor(user));
  }, [user, loading, role, router]);

  return (
    <div className="container-shell py-8">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="min-w-0">
          {role === "seller" && user?.sellerStatus === "pending" && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-200">Seller status: pending admin approval.</div>
          )}
          <DashboardSidebar role={role} />
        </div>
        <main className="min-w-0 max-w-full">
          <DashboardHeader title={title} />
          {loading ? <div className="card p-6">Loading...</div> : children}
        </main>
      </div>
    </div>
  );
}
