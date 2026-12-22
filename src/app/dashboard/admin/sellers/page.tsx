"use client";
import { useEffect, useRef, useState } from "react";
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
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading seller applications"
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

export default function AdminSellerAppsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const detailsReqRef = useRef(0);

  const closeModal = () => {
    detailsReqRef.current += 1;
    setSelected(null);
  };

  const load = (active = true) =>
    apiGet<{ data: any[] }>("/api/seller-applications")
      .then((r) => {
        if (active) setApps(Array.isArray(r?.data) ? r.data : []);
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

  const review = async (id: string, status: "approved" | "rejected") => {
    try {
      await apiPatch(`/api/seller-applications/${id}/review`, { status });
      toast.success(`Application ${status}`);
      closeModal();
      load(true);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const openDetails = async (id: string) => {
    const reqId = ++detailsReqRef.current;
    const existing = apps.find((item) => String(item._id) === String(id));
    if (existing) setSelected(existing);

    try {
      const r = await apiGet<{ data: any }>(`/api/seller-applications/${id}`);
      if (detailsReqRef.current !== reqId) return;
      if (r?.data) setSelected(r.data);
    } catch (e: any) {
      if (detailsReqRef.current !== reqId) return;
      if (!existing) toast.error(e.message);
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
      {loading ? (
        <SixDotSpinner />
      ) : (
        <div className="space-y-4">
          {apps.map((a) => (
            <div
              key={a._id}
              className="card rounded-2xl border border-slate-200/80 p-5 shadow-xs dark:border-slate-800"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => openDetails(a._id)}
                    className="font-semibold text-brand hover:underline"
                  >
                    {a.shopName || a.name || "Applicant"}
                  </button>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {a.name || a.user?.name} — {a.email || a.user?.email}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {a.reason}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Status:{" "}
                    <span
                      className={`rounded-full px-2 py-0.5 font-medium capitalize ${badge(
                        a.status
                      )}`}
                    >
                      {a.status}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/70 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                    onClick={() => openDetails(a._id)}
                  >
                    Details
                  </button>
                  {a.status !== "approved" && (
                    <button
                      type="button"
                      className="whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                      onClick={() => review(a._id, "approved")}
                    >
                      Approve
                    </button>
                  )}
                  {a.status !== "approved" && (
                    <button
                      type="button"
                      className="whitespace-nowrap rounded-lg border border-red-500/40 bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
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
            <div className="card p-6 text-slate-500">No applications found.</div>
          )}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            className="card max-h-[85vh] w-full max-w-lg overflow-auto rounded-2xl border border-slate-200/80 p-6 shadow-xl dark:border-slate-800"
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
                type="button"
                className="rounded-lg px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={closeModal}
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
                type="button"
                className="whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                onClick={closeModal}
              >
                Close
              </button>
              {selected.status !== "approved" && (
                <button
                  type="button"
                  className="whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                  onClick={() => review(selected._id, "approved")}
                >
                  Approve
                </button>
              )}
              {selected.status !== "approved" && (
                <button
                  type="button"
                  className="whitespace-nowrap rounded-lg border border-red-500/40 bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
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