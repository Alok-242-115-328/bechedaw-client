"use client";
const RANGES = ["hour","day","week","month"] as const;
export type Range = typeof RANGES[number];
export function RangeSwitcher({ value, onChange }: { value: Range; onChange: (v: Range) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-1 dark:border-emerald-900/40 dark:bg-slate-900">
      {RANGES.map((r) => (
        <button key={r} type="button" onClick={() => onChange(r)} className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${value===r?"bg-brand text-white shadow-sm":"text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"}`}>
          {r}
        </button>
      ))}
    </div>
  );
}
