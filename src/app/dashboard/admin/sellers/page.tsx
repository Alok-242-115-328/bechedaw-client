"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

export default function AdminSellerAppsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [showLoader, setShowLoader] = useState(true);

  const load = () =>
    apiGet<{ data: any[] }>("/api/seller-applications")
      .then((r) => setApps(r.data))
      .catch(() => {});

  useEffect(() => {
    load();
    const timer = setTimeout(() => setShowLoader(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const review = async (id: string, status: "approved" | "rejected") => {
    try {
      await apiPatch(`/api/seller-applications/${id}/review`, { status });
      toast.success(`Application ${status}`);
      setSelected(null);
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const openDetails = async (id: string) => {
    try {
      const r = await apiGet<{ data: any }>(`/api/seller-applications/${id}`);
      setSelected(r.data);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const badge = (status: string) =>
    status === "approved"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
      : status === "rejected"
      ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
      : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";

  return (
    <DashboardShell role="admin" title="Seller Applications">
      {showLoader && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs"
          aria-label="Loading"
        >
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-8 py-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/95">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500 dark:border-slate-700 dark:border-t-emerald-400" />
            <p className="text-xs font-medium tracking-wide text-slate-600 dark:text-slate-300">
              Loading Seller Applications...
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {apps.map((a) => (
          <div
            key={a._id}
            className="card rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <button
                  onClick={() => openDetails(a._id)}
                  className="text-base font-semibold text-brand hover:underline"
                >
                  {a.shopName || a.name || "Applicant"}
                </button>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {a.name || a.user?.name} — {a.email || a.user?.email}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {a.reason}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Status:{" "}
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-medium capitalize ${badge(
                      a.status
                    )}`}
                  >
                    {a.status}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="btn-outline inline-flex items-center rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  onClick={() => openDetails(a._id)}
                >
                  Details
                </button>
                {a.status !== "approved" && (
                  <button
                    className="btn-primary inline-flex items-center rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-500"
                    onClick={() => review(a._id, "approved")}
                  >
                    Approve
                  </button>
                )}
                {a.status !== "approved" && (
                  <button
                    className="inline-flex items-center rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                    onClick={() => review(a._id, "rejected")}
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {!apps.length && (
          <div className="card rounded-2xl border border-slate-200/80 bg-white/90 p-6 text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
            No applications found.
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="card max-h-[85vh] w-full max-w-lg overflow-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  Applicant Details
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Submitted seller application
                </p>
              </div>
              <button
                className="rounded-lg px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="mt-5 grid gap-3 text-sm">
              <Row label="Shop name" value={selected.shopName} />
              <Row label="Name" value={selected.name || selected.user?.name} />
              <Row
                label="Email"
                value={selected.email || selected.user?.email}
              />
              <Row label="Role" value={selected.role || selected.user?.role} />
              <Row
                label="Seller status"
                value={selected.sellerStatus || selected.user?.sellerStatus}
              />
              <Row label="Phone" value={selected.phone} />
              <Row label="Address" value={selected.address} />
              <Row
                label="NID / ID number"
                value={selected.nidNumber || selected.nidOrIdNumber}
              />
              <Row label="Status" value={selected.status} />
              <Row label="Reason" value={selected.reason} />
              {selected.adminNote && (
                <Row label="Admin note" value={selected.adminNote} />
              )}
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  NID / ID photo
                </p>
                {selected.nidPhoto ? (
                  <img
                    src={selected.nidPhoto}
                    alt="NID card"
                    className="mt-2 max-h-64 w-full rounded-lg border object-contain dark:border-slate-700"
                  />
                ) : (
                  <p className="mt-1 text-slate-500">Not provided</p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="btn-outline rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium dark:border-slate-700"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              {selected.status !== "approved" && (
                <button
                  className="btn-primary rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                  onClick={() => review(selected._id, "approved")}
                >
                  Approve
                </button>
              )}
              {selected.status !== "approved" && (
                <button
                  className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
                  onClick={() => review(selected._id, "rejected")}
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function Row({ label, value }: { label: string; value?: any }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2 dark:border-slate-800">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="text-right font-medium">{value || "-"}</span>
    </div>
  );
}