"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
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

function getListingPhoto(item: any): string {
  if (Array.isArray(item?.images) && item.images.length > 0) {
    const first = item.images[0];
    if (typeof first === "string") return first;
    if (first?.url) return first.url;
  }
  return item?.image || item?.photo || item?.thumbnail || "";
}

export default function AdminListingsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState<boolean>(true);

  const load = (isMounted = true) =>
    apiGet<{ data: any[] }>("/api/listings/admin/all")
      .then((r) => {
        if (isMounted) {
          setItems(Array.isArray(r?.data) ? r.data : []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingListings(false);
      });

  useEffect(() => {
    let active = true;
    load(active);
    return () => {
      active = false;
    };
  }, []);

  const review = async (id: string, status: "approved" | "rejected") => {
    try {
      await apiPatch(`/api/listings/${id}/review`, { status });
      toast.success(`Listing ${status}`);
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const del = async (id: string) => {
    if (!confirm("Delete listing?")) return;
    try {
      await apiDelete(`/api/listings/${id}`);
      toast.success("Deleted");
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const bgPhoto =
    items.map(getListingPhoto).find(Boolean) || "/banner-stack.png";

  return (
    <DashboardShell role="admin" title="Listings Moderation">
      {loadingListings ? (
        <SixDotSpinner />
      ) : (
        <>
          <style jsx global>{`
            @keyframes listingBgSlideLR {
              0% {
                transform: translateX(-35%);
              }
              50% {
                transform: translateX(35%);
              }
              100% {
                transform: translateX(-35%);
              }
            }
            .listing-bg-slide {
              animation: listingBgSlideLR 16s ease-in-out infinite;
            }
          `}</style>

          <div className="card relative overflow-hidden">
            {/* পরীক্ষামূলক ব্যাকগ্রাউন্ড অ্যানিমেটেড ফটো (বাম থেকে ডানে, ~70% ট্রান্সপারেন্সি) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <img
                src={bgPhoto}
                alt=""
                className="listing-bg-slide h-full w-full object-cover opacity-30 blur-[1px]"
              />
              <div className="absolute inset-0 bg-white/70 dark:bg-slate-950/75" />
            </div>

            <div className="relative z-10 w-full max-w-full overflow-x-auto overscroll-x-contain">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50/90 text-left text-slate-600 dark:bg-slate-900/90 dark:text-slate-300">
                  <tr>
                    <th className="p-3">Photo</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Seller</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => {
                    const photo = getListingPhoto(i);
                    return (
                      <tr key={i._id} className="border-t dark:border-slate-800">
                        <td className="p-3">
                          {photo ? (
                            <img
                              src={photo}
                              alt={i.title || "Listing photo"}
                              className="h-11 w-11 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                              No Img
                            </div>
                          )}
                        </td>
                        <td className="p-3">{i.title}</td>
                        <td className="p-3">{i.seller?.name}</td>
                        <td className="p-3">{formatBDT(i.price)}</td>
                        <td className="p-3 capitalize">{i.status}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                              onClick={() => review(i._id, "approved")}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
                              onClick={() => review(i._id, "rejected")}
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-500/20 dark:text-red-300"
                              onClick={() => del(i._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!items.length && (
                    <tr>
                      <td
                        className="p-6 text-slate-500 dark:text-slate-400"
                        colSpan={6}
                      >
                        No listings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}