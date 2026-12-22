"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import toast from "react-hot-toast";

function OrdersOrbitalLoader() {
  const dots = [
    { color: "bg-sky-500", angle: 0 },
    { color: "bg-cyan-400", angle: 60 },
    { color: "bg-teal-400", angle: 120 },
    { color: "bg-emerald-500", angle: 180 },
    { color: "bg-sky-400", angle: 240 },
    { color: "bg-emerald-400", angle: 300 },
  ];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading listings"
      className="flex items-center justify-center py-12"
    >
      <div
        className="relative h-12 w-12 animate-spin"
        style={{ animationDuration: "1.4s" }}
      >
        {dots.map((dot, idx) => (
          <span
            key={idx}
            className="absolute inset-0 flex items-start justify-center"
            style={{ transform: `rotate(${dot.angle}deg)` }}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${dot.color}`} />
          </span>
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
              {loadingListings ? (
                <tr>
                  <td colSpan={6}>
                    <OrdersOrbitalLoader />
                  </td>
                </tr>
              ) : (
                <>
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
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}