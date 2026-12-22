"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

const DOTS = [
  { angle: 0, color: "#10b981", opacity: 1 },
  { angle: 60, color: "#06b6d4", opacity: 0.9 },
  { angle: 120, color: "#38bdf8", opacity: 0.8 },
  { angle: 180, color: "#0ea5e9", opacity: 0.7 },
  { angle: 240, color: "#22d3ee", opacity: 0.55 },
  { angle: 300, color: "#34d399", opacity: 0.4 },
];

function SixDotSpinner() {
  return (
    <div className="flex items-center justify-center py-14" aria-label="Loading">
      <div className="relative h-12 w-12 animate-spin [animation-duration:1.4s]">
        {DOTS.map((d) => (
          <span
            key={d.angle}
            style={{
              transform: `rotate(${d.angle}deg) translateY(-17px)`,
              backgroundColor: d.color,
              opacity: d.opacity,
            }}
            className="absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-2.5 w-2.5 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    apiGet<{ data: any[] }>("/api/users")
      .then((r) => setUsers(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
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
      {loading ? (
        <SixDotSpinner />
      ) : (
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
                          update(u._id, {
                            role: "seller",
                            sellerStatus: "approved",
                          })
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
                        onClick={() =>
                          update(u._id, { isBlocked: !u.isBlocked })
                        }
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
      )}
    </DashboardShell>
  );
}