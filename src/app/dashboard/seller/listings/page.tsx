"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiDelete, apiGet } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import toast from "react-hot-toast";
import Link from "next/link";

function CircularDotsLoader() {
  const dots = [0, 1, 2, 3, 4, 5, 6, 7];
  const colors = [
    "bg-emerald-400",
    "bg-teal-400",
    "bg-cyan-400",
    "bg-sky-400",
    "bg-indigo-400",
    "bg-violet-400",
    "bg-fuchsia-400",
    "bg-emerald-300",
  ];

  return (
    <div className="flex items-center justify-center py-12" role="status" aria-label="Loading listings">
      <div className="relative h-12 w-12">
        {dots.map((i) => {
          const angle = (i * 360) / dots.length;
          return (
            <span
              key={i}
              style={{
                transform: `rotate(${angle}deg) translate(0, -18px)`,
                animationDelay: `${i * 0.1}s`,
              }}
              className={`absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 animate-pulse rounded-full ${colors[i]}`}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function SellerListingsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const r = await apiGet<{ data: any[] }>("/api/listings/mine");
      setItems(r.data || []);
    } catch {
      // keep existing behavior
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    load(true);
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/listings/${deleteTarget.id}`);
      toast.success("Deleted");
      setDeleteTarget(null);
      await load(false);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const statusClass = (s: string) =>
    s === "approved"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
      : s === "rejected"
        ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";

  return (
    <DashboardShell role="seller" title="My Listings">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">Your listings and their approval status.</p>
        <Link href="/dashboard/seller/listings/create" className="btn-primary">
          Create Listing
        </Link>
      </div>

      <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <tr>
              <th className="p-3">Item</th>
              <th className="p-3">Category</th>
              <th className="p-3">Condition</th>
              <th className="p-3">Price</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6">
                  <CircularDotsLoader />
                </td>
              </tr>
            ) : (
              <>
                {items.map((i) => (
                  <tr key={i._id} className="border-t dark:border-slate-800">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {i.images?.[0] ? (
                          <img
                            src={i.images[0]}
                            alt={i.title}
                            className="h-12 w-12 rounded-lg border object-cover dark:border-slate-700"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800" />
                        )}
                        <div>
                          <p className="font-medium">{i.title}</p>
                          <p className="text-xs text-slate-500">{i.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">{i.category?.name || "-"}</td>
                    <td className="p-3 capitalize">{i.condition}</td>
                    <td className="p-3">{formatBDT(i.price || 0)}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${statusClass(i.status)}`}>
                        {i.status}
                      </span>
                      {i.status === "rejected" && (
                        <p className="mt-1 max-w-56 text-xs text-red-600 dark:text-red-300">
                          Rejected by admin. Update details before resubmitting; it is not live.
                        </p>
                      )}
                    </td>
                    <td className="p-3">
                      <Link href={`/dashboard/seller/listings/${i._id}/edit`} className="mr-3 font-medium text-brand">
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ id: i._id, title: i.title })}
                        className="font-medium text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!items.length && (
                  <tr>
                    <td className="p-6 text-slate-500" colSpan={6}>
                      No listings yet.{" "}
                      <Link href="/dashboard/seller/listings/create" className="font-medium text-brand">
                        Create one
                      </Link>
                      .
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-xl">
            <h3 className="text-base font-semibold">Delete this listing?</h3>
            <p className="mt-2 text-sm text-slate-300">
              &ldquo;{deleteTarget.title}&rdquo; will be deleted.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}