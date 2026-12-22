"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import toast from "react-hot-toast";

const DOTS = [
  { angle: 0, color: "#10b981", opacity: 1 },
  { angle: 45, color: "#06b6d4", opacity: 0.9 },
  { angle: 90, color: "#38bdf8", opacity: 0.8 },
  { angle: 135, color: "#0ea5e9", opacity: 0.7 },
  { angle: 180, color: "#10b981", opacity: 0.6 },
  { angle: 225, color: "#22d3ee", opacity: 0.5 },
  { angle: 270, color: "#0284c7", opacity: 0.4 },
  { angle: 315, color: "#34d399", opacity: 0.3 },
];

function DotSpinner() {
  return (
    <div className="flex items-center justify-center py-14" aria-label="Loading">
      <div className="relative h-12 w-12 animate-spin [animation-duration:1.4s]">
        {DOTS.map((d) => (
          <span
            key={d.angle}
            style={{
              transform: `rotate(${d.angle}deg) translateY(-18px)`,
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

  const load = () =>
    apiGet<{ data: any[] }>("/api/seller-applications")
      .then((r) => setApps(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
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
    const existing = apps.find((item) => item._id === id);
    if (existing) setSelected(existing);
    try {
      const r = await apiGet<{ data: any }>(`/api/seller-applications/${id}`);
      if (r?.data) setSelected(r.data);
    } catch (e: any) {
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
        <DotSpinner />
      ) : (
        <div className="space-y-4">
          {apps.map((a) => (
            <div key={a._id} className="card p-5">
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
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-outline py-2"
                    onClick={() => openDetails(a._id)}
                  >
                    Details
                  </button>
                  {a.status !== "approved" && (
                    <button
                      type="button"
                      className="btn-primary py-2"
                      onClick={() => review(a._id, "approved")}
                    >
                      Approve
                    </button>
                  )}
                  {a.status !== "approved" && (
                    <button
                      type="button"
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="card max-h-[85vh] w-full max-w-lg overflow-auto p-6"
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
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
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
                type="button"
                className="btn-outline py-2"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              {selected.status !== "approved" && (
                <button
                  type="button"
                  className="btn-primary py-2"
                  onClick={() => review(selected._id, "approved")}
                >
                  Approve
                </button>
              )}
              {selected.status !== "approved" && (
                <button
                  type="button"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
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