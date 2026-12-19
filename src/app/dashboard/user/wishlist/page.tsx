"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
import type { Listing } from "@/types";
import { ListingCard } from "@/components/ui/ListingCard";
import { EmptyState } from "@/components/ui/EmptyState";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => apiGet<{data:any[]}>("/api/wishlist").then(r=>setItems((r.data||[]).map((x:any)=>x.listing || x))).catch(()=>setItems([])).finally(()=>setLoading(false));
  useEffect(()=>{ load(); },[]);
  const remove = async (id:string) => { try { await apiDelete(`/api/wishlist/${id}`); setItems(s=>s.filter(i=>i._id!==id)); toast.success("Removed"); } catch(e:any){ toast.error(e.message); } };
  return (
    <DashboardShell role="user" title="Wishlist">
      {loading ? <div className="card p-6">Loading...</div> : items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{items.map(i=><ListingCard key={i._id} item={i} wished onToggleWish={remove} />)}</div>
      ) : <EmptyState title="No saved items" description="Save listings from Browse to see them here." />}
    </DashboardShell>
  );
}
