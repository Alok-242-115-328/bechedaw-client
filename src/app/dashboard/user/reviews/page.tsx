"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet } from "@/lib/api";

export default function UserReviewsPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(()=>{ apiGet<{data:any[]}>("/api/reviews/mine").then(r=>setItems(r.data||[])).catch(()=>setItems([])); },[]);
  return (
    <DashboardShell role="user" title="My Reviews">
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-900 dark:text-slate-300"><tr><th className="p-3">Listing</th><th className="p-3">Rating</th><th className="p-3">Comment</th><th className="p-3">Date</th></tr></thead>
          <tbody>{items.map(r=>(<tr key={r._id} className="border-t dark:border-slate-800"><td className="p-3">{r.listing?.title||"Listing"}</td><td className="p-3">{r.rating}/5</td><td className="p-3">{r.comment}</td><td className="p-3">{new Date(r.createdAt).toLocaleDateString()}</td></tr>))}
          {!items.length && <tr><td className="p-6 text-slate-500" colSpan={4}>No reviews yet.</td></tr>}</tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
