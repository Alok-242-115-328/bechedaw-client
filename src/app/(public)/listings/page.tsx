"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, apiPost, apiDelete } from "@/lib/api";
import type { Listing, Category } from "@/types";
import { ListingCard } from "@/components/ui/ListingCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import toast from "react-hot-toast";
import { useSessionUser } from "@/hooks/useSessionUser";

function BrowseInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user } = useSessionUser();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    search: sp.get("search") || "", category: sp.get("category") || "", minPrice: sp.get("minPrice") || "", maxPrice: sp.get("maxPrice") || "",
    condition: sp.get("condition") || "", location: sp.get("location") || "", sort: sp.get("sort") || "newest", page: sp.get("page") || "1",
  });

  useEffect(() => { apiGet<{data:Category[]}>("/api/categories").then(r=>setCategories(r.data)).catch(()=>{}); }, []);
  useEffect(() => { if (user) apiGet<{data:any[]}>("/api/wishlist").then(r=>setWishlistIds((r.data||[]).map((x:any)=>x._id||x.listing?._id||x.listingId).filter(Boolean))).catch(()=>{}); }, [user]);
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k,v]) => { if (v) params.set(k, v); });
    router.replace(`/listings?${params.toString()}`);
    setLoading(true);
    apiGet<{data:Listing[]; meta:any}>(`/api/listings?${params.toString()}&limit=12`)
      .then((r)=>{ setListings(r.data); setMeta(r.meta); })
      .catch(()=>{ setListings([]); setMeta(null); })
      .finally(()=>setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search, filters.category, filters.minPrice, filters.maxPrice, filters.condition, filters.location, filters.sort, filters.page]);

  const set = (k: string, v: string) => setFilters((f) => ({ ...f, [k]: v, page: k === "page" ? v : "1" }));
  const toggleWish = async (id: string) => {
    if (!user) { toast.error("Login to save favorites"); return; }
    try {
      if (wishlistIds.includes(id)) { await apiDelete(`/api/wishlist/${id}`); setWishlistIds((s)=>s.filter(x=>x!==id)); toast.success("Removed from wishlist"); }
      else { await apiPost(`/api/wishlist/${id}`); setWishlistIds((s)=>[...s,id]); toast.success("Saved to wishlist"); }
    } catch (e:any) { toast.error(e.message || "Wishlist action failed"); }
  };

  return (
    <main className="container-shell py-10">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Browse Listings</h1>
        <p className="text-slate-600 dark:text-slate-300">Find pre-owned goods by search, category, price, condition, and location.</p>
      </div>
      <div className="card p-4 mb-6 grid gap-3 md:grid-cols-6">
        <input className="input md:col-span-2" placeholder="Search title/description" value={filters.search} onChange={e=>set("search",e.target.value)} />
        <select className="input" value={filters.category} onChange={e=>set("category",e.target.value)}>
          <option value="">All categories</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="input" value={filters.condition} onChange={e=>set("condition",e.target.value)}>
          <option value="">Any condition</option>{["new","like-new","good","fair","used"].map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <input className="input" placeholder="Location" value={filters.location} onChange={e=>set("location",e.target.value)} />
        <select className="input" value={filters.sort} onChange={e=>set("sort",e.target.value)}>
          <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="popular">Most Viewed</option>
        </select>
        <input className="input" placeholder="Min price" type="number" value={filters.minPrice} onChange={e=>set("minPrice",e.target.value)} />
        <input className="input" placeholder="Max price" type="number" value={filters.maxPrice} onChange={e=>set("maxPrice",e.target.value)} />
        <div className="md:col-span-4 flex items-center text-sm text-slate-500 dark:text-slate-400">{meta ? `${meta.total} results` : " "}</div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="card overflow-hidden"><Skeleton className="aspect-[4/3] w-full rounded-none"/><div className="p-4 space-y-2"><Skeleton className="h-4 w-2/3"/><Skeleton className="h-5 w-full"/></div></div>)}</div>
      ) : listings.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{listings.map(item => <ListingCard key={item._id} item={item} wished={wishlistIds.includes(item._id)} onToggleWish={toggleWish} />)}</div>
          <div className="mt-8 flex items-center justify-center gap-2">
            <button className="btn-outline py-2" disabled={(meta?.page||1)<=1} onClick={()=>set("page", String((meta?.page||1)-1))}>Prev</button>
            <span className="text-sm text-slate-600 dark:text-slate-300">Page {meta?.page || 1} of {meta?.totalPages || 1}</span>
            <button className="btn-outline py-2" disabled={(meta?.page||1) >= (meta?.totalPages||1)} onClick={()=>set("page", String((meta?.page||1)+1))}>Next</button>
          </div>
        </>
      ) : <EmptyState title="No listings found" description="Try adjusting filters or check back later." />}
    </main>
  );
}

export default function ListingsPage() {
  return <Suspense fallback={<main className="container-shell py-10">Loading...</main>}><BrowseInner /></Suspense>;
}
