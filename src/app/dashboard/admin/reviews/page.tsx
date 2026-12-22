"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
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
      aria-label="Loading reviews"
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

export default function AdminReviewsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetReview, setTargetReview] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const load = (active = true) =>
    apiGet<{ data: any[] }>("/api/reviews/admin/all")
      .then((r) => {
        if (active) setItems(Array.isArray(r?.data) ? r.data : []);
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

  const confirmDelete = async () => {
    if (!targetReview?._id || deleting) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/reviews/${targetReview._id}`);
      toast.success("Deleted");
      setTargetReview(null);
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell role="admin" title="Reviews">
      {loading ? (
        <SixDotSpinner />
      ) : (
        <div className="card w-full max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200/80 shadow-xs dark:border-slate-800">
          <table className="min-w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-100/90 text-left text-slate-700 dark:border-slate-800 dark:bg-slate-800/90 dark:text-slate-200">
              <tr>
                <th className="whitespace-nowrap p-3.5 font-semibold">Listing</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Reviewer</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Rating</th>
                <th className="p-3.5 font-semibold">Comment</th>
                <th className="whitespace-nowrap p-3.5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {items.map((r) => (
                <tr
                  key={r._id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap p-3.5 font-medium">
                    {r.listing?.title}
                  </td>
                  <td className="whitespace-nowrap p-3.5 text-slate-600 dark:text-slate-300">
                    {r.reviewer?.name}
                  </td>
                  <td className="whitespace-nowrap p-3.5">{r.rating}/5</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300">
                    {r.comment}
                  </td>
                  <td className="whitespace-nowrap p-3.5">
                    <button
                      type="button"
                      onClick={() => setTargetReview(r)}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-500/20 dark:text-red-300"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td
                    className="p-6 text-slate-500 dark:text-slate-400"
                    colSpan={5}
                  >
                    No reviews.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {targetReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setTargetReview(null)}
        >
          <div
            className="card w-full max-w-sm rounded-2xl border border-slate-200/80 p-6 shadow-xl dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold">Delete Review?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete this review by{" "}
              <span className="font-semibold">
                {targetReview.reviewer?.name || "user"}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setTargetReview(null)}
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