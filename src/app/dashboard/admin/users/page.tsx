"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

const DOTS = [
  { angle: 0, color: "#10b981", delay: "0s" },
  { angle: 45, color: "#06b6d4", delay: "0.12s" },
  { angle: 90, color: "#38bdf8", delay: "0.24s" },
  { angle: 135, color: "#0ea5e9", delay: "0.36s" },
  { angle: 180, color: "#10b981", delay: "0.48s" },
  { angle: 225, color: "#22d3ee", delay: "0.6s" },
  { angle: 270, color: "#0284c7", delay: "0.72s" },
  { angle: 315, color: "#34d399", delay: "0.84s" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [showLoader, setShowLoader] = useState(true);

  const load = () =>
    apiGet<{ data: any[] }>("/api/users")
      .then((r) => setUsers(r.data))
      .catch(() => {});

  useEffect(() => {
    load();
    const timer = setTimeout(() => setShowLoader(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const update = async (id: string, payload: any) => {
    try {
      await apiPatch(`/api/users/${id}`, payload);
      toast.success("User updated");
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <DashboardShell role="admin" title="Users & Sellers">
      <style>{`
        @keyframes dotRingPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(0.75); opacity: 0.35; }
          50% { transform: translate(-50%, -50%) scale(1.25); opacity: 1; }
        }
      `}</style>

      {showLoader && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs"
          aria-label="Loading"
        >
          <div className="relative h-14 w-14">
            {DOTS.map((d) => {
              const rad = (d.angle * Math.PI) / 180;
              const radius = 20;
              const left = `calc(50% + ${Math.cos(rad) * radius}px)`;
              const top = `calc(50% + ${Math.sin(rad) * radius}px)`;
              return (
                <span
                  key={d.angle}
                  style={{
                    left,
                    top,
                    backgroundColor: d.color,
                    animation: `dotRingPulse 1s ease-in-out ${d.delay} infinite`,
                  }}
                  className="absolute h-2.5 w-2.5 rounded-full"
                />
              );
            })}
          </div>
        </div>
      )}

      <div className="card overflow-x-auto rounded-2xl border border-slate-200/80 shadow-xs dark:border-slate-800">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-100/90 text-left text-slate-700 dark:border-slate-800 dark:bg-slate-800/90 dark:text-slate-200">
            <tr>
              <th className="p-3.5 font-semibold">Name</th>
              <th className="p-3.5 font-semibold">Email</th>
              <th className="p-3.5 font-semibold">Role</th>
              <th className="p-3.5 font-semibold">Seller Status</th>
              <th className="p-3.5 font-semibold">Blocked</th>
              <th className="p-3.5 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {users.map((u) => (
              <tr
                key={u._id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="p-3.5 font-medium">{u.name}</td>
                <td className="p-3.5 text-slate-600 dark:text-slate-300">
                  {u.email}
                </td>
                <td className="p-3.5 capitalize">{u.role}</td>
                <td className="p-3.5 capitalize">{u.sellerStatus}</td>
                <td className="p-3.5">{u.isBlocked ? "Yes" : "No"}</td>
                <td className="p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300"
                      onClick={() =>
                        update(u._id, { role: "seller", sellerStatus: "approved" })
                      }
                    >
                      Approve Seller
                    </button>
                    <button
                      type="button"
                      className={
                        u.isBlocked
                          ? "rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-500/25 dark:text-amber-300"
                          : "rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-500/25 dark:text-rose-300"
                      }
                      onClick={() => update(u._id, { isBlocked: !u.isBlocked })}
                    >
                      {u.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!users.length && (
              <tr>
                <td
                  className="p-6 text-slate-500 dark:text-slate-400"
                  colSpan={6}
                >
                  No users found (admin auth required).
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}