"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPost, apiDelete } from "@/lib/api";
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
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading categories"
      className="flex items-center justify-center py-14"
    >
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

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [targetCat, setTargetCat] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const load = (active = true) =>
    apiGet<{ data: any[] }>("/api/categories/admin/all")
      .then((r) => {
        if (active) setCats(Array.isArray(r?.data) ? r.data : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

  useEffect(() => {
    let active = true;
    load(active);
    return () => {
      active = false;
    };
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiPost("/api/categories", { name });
      setName("");
      toast.success("Category created");
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const confirmDelete = async () => {
    if (!targetCat?._id || deleting) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/categories/${targetCat._id}`);
      toast.success("Deleted");
      setTargetCat(null);
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell role="admin" title="Categories">
      <form
        onSubmit={add}
        className="card mb-6 flex max-w-xl gap-3 rounded-2xl border border-slate-200/80 p-5 shadow-xs dark:border-slate-800"
      >
        <input
          className="input"
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">
          Add
        </button>
      </form>

      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200/80 shadow-xs dark:border-slate-800">
        {loading ? (
          <SixDotSpinner />
        ) : (
          <table className="min-w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-100/90 text-left text-slate-700 dark:border-slate-800 dark:bg-slate-800/90 dark:text-slate-200">
              <tr>
                <th className="p-3.5 font-semibold">Name</th>
                <th className="p-3.5 font-semibold">Slug</th>
                <th className="p-3.5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {cats.map((c) => (
                <tr
                  key={c._id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="p-3.5 font-medium">{c.name}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300">
                    {c.slug}
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => setTargetCat(c)}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-500/20 dark:text-red-300"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!cats.length && (
                <tr>
                  <td
                    className="p-6 text-slate-500 dark:text-slate-400"
                    colSpan={3}
                  >
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {targetCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setTargetCat(null)}
        >
          <div
            className="card w-full max-w-sm rounded-2xl border border-slate-200/80 p-6 shadow-xl dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold">Delete Category?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{targetCat.name}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setTargetCat(null)}
                className="btn-outline px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}