"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Star } from "lucide-react";
import toast from "react-hot-toast";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useRoleGuards } from "@/lib/roleGuards";
import { formatBDT } from "@/lib/utils";
import type { Listing } from "@/types";

export function ListingCard({ item, wished = false, onToggleWish }: { item: Listing; wished?: boolean; onToggleWish?: (id: string) => void }) {
  const { user, adminBlocked, guardWishlist } = useRoleGuards();
  const [saved, setSaved] = useState(wished);
  const img = item.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop";
  const category = typeof item.category === "object" ? item.category?.name : "Category";
  const rating = Number(item.averageRating ?? item.rating ?? 0);
  const reviewCount = Number(item.reviewCount ?? item.reviewsCount ?? 0);

  useEffect(() => { setSaved(wished); }, [wished]);
  useEffect(() => {
    if (onToggleWish || !user) return;
    apiGet<{data:any[]}>("/api/wishlist").then(r => setSaved((r.data||[]).some((x:any)=>(x._id||x.listing?._id||x.listingId)===item._id))).catch(()=>{});
  }, [user, item._id, onToggleWish]);

  const toggleSelf = async () => {
    if (!user) { toast.error("Login to use wishlist"); return; }
    try {
      if (saved) { await apiDelete(`/api/wishlist/${item._id}`); setSaved(false); toast.success("Removed from wishlist"); }
      else { await apiPost(`/api/wishlist/${item._id}`); setSaved(true); toast.success("Saved to wishlist"); }
    } catch (e:any) { toast.error(e.message || "Wishlist action failed"); }
  };
  const isSaved = onToggleWish ? wished : saved;
  const handleWish = (event: React.MouseEvent) => {
    if (guardWishlist(event)) return;
    if (onToggleWish) onToggleWish(item._id);
    else void toggleSelf();
  };
  return (
    <article className="card group relative flex h-full w-full flex-col overflow-hidden">
      <Link href={`/listings/${item._id}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Image src={img} alt={item.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition duration-300 group-hover:scale-[1.01]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold capitalize text-slate-700 shadow-sm dark:bg-slate-900/90 dark:text-slate-200">{item.condition}</span>
      </Link>
      <button type="button" onClick={handleWish} aria-disabled={adminBlocked} aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"} className={`absolute right-3 top-3 z-10 rounded-full border bg-white/95 p-2 shadow-sm transition hover:scale-105 dark:bg-slate-900/90 ${isSaved ? "text-rose-500 border-rose-100 dark:border-rose-900/40" : "text-slate-500 border-slate-200 dark:border-slate-700 dark:text-slate-300"} ${adminBlocked ? "cursor-not-allowed opacity-60" : ""}`}>
        <Heart className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
      </button>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-brand">{category}</p>
        <Link href={`/listings/${item._id}`} className="mt-1 line-clamp-1 font-semibold text-slate-900 dark:text-slate-100">{item.title}</Link>
        <p className="mt-1 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">{item.location}</p>
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          {[1,2,3,4,5].map((s) => <Star key={s} className={`h-3.5 w-3.5 ${rating >= s ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"}`} />)}
          <span className="ml-1">{rating > 0 ? rating.toFixed(1) : "New"}</span>
          {reviewCount > 0 && <span>({reviewCount})</span>}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-lg font-bold text-slate-900 dark:text-white">{item.price != null ? formatBDT(item.price) : "Price N/A"}</span>
          <Link href={`/listings/${item._id}`} className="btn-outline px-3 py-2 text-xs">Details</Link>
        </div>
      </div>
    </article>
  );
}

