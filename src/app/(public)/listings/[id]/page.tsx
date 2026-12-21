"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { apiGet, apiPost, apiDelete } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import type { Listing } from "@/types";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heart, Star } from "lucide-react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useRoleGuards } from "@/lib/roleGuards";

function entityId(value: any) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
}

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, adminBlocked, guardBuyNow, guardWishlist } = useRoleGuards();
  const [item, setItem] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [wished, setWished] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiGet<{data:Listing}>(`/api/listings/${id}`).then(r=>setItem(r.data)).catch(()=>setItem(null)).finally(()=>setLoading(false));
    apiGet<{data:any[]}>("/api/wishlist").then(r=>setWished((r.data||[]).some((x:any)=>(x._id||x.listing?._id||x.listingId)===id))).catch(()=>{});
    apiGet<{data:any[]}>(`/api/reviews/listing/${id}`).then(r=>setReviews(r.data||[])).catch(()=>setReviews([]));
  }, [id]);

  const toggleWish = async (event?: React.MouseEvent) => {
    if (guardWishlist(event)) return;
    try {
      if (wished) { await apiDelete(`/api/wishlist/${id}`); setWished(false); toast.success("Removed from wishlist"); }
      else { await apiPost(`/api/wishlist/${id}`); setWished(true); toast.success("Saved to wishlist"); }
    } catch (e:any) { toast.error(e.message || "Login required to use wishlist"); }
  };

  const seller = item?.seller && typeof item.seller === "object" ? item.seller : {};
  const owner = (item as any)?.owner && typeof (item as any).owner === "object" ? (item as any).owner : seller;
  const sellerId = entityId(item?.seller || (item as any)?.owner);
  const currentUserId = entityId(user);
  const isOwner = Boolean(sellerId && currentUserId && sellerId === currentUserId);
  const ownerEmail = String((owner as any).email || (item as any)?.ownerEmail || (isOwner ? (user as any)?.email || "" : "") || "Not provided");
  const ownerPhone = String((owner as any).phone || (owner as any).number || (item as any)?.ownerPhone || (isOwner ? (user as any)?.phone || (user as any)?.number || "" : "") || "Not provided");

  const orderNow = async (event?: React.MouseEvent) => {
    if (guardBuyNow(event)) return;
    if (isOwner) { toast.error("This is your product."); return; }
    setOrdering(true);
    try {
      const r = await apiPost<{data:any}>("/api/orders", { listingId: id, shippingAddress: "Address to be confirmed" });
      toast.success("Order created. Proceed to checkout.");
      router.push(`/checkout/${id}?orderId=${r.data._id}`);
    } catch (e: any) {
      toast.error(e.message || "Login required to order.");
      if ((e.message || "").toLowerCase().includes("unauthorized")) router.push("/login");
    } finally { setOrdering(false); }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("Login to submit a review"); router.push("/login"); return; }
    setSubmitting(true);
    try {
      const res = await apiPost<{data:any}>("/api/reviews", { listingId: id, rating: Number(reviewForm.rating), comment: reviewForm.comment });
      toast.success("Review submitted");
      if (res?.data) setReviews((prev)=>[res.data, ...prev.filter((r)=>r._id !== res.data._id)]);
      else apiGet<{data:any[]}>(`/api/reviews/listing/${id}`).then(r=>setReviews(r.data||[])).catch(()=>{});
      setReviewForm({ rating: 5, comment: "" });
    } catch (e:any) { toast.error(e.message || "Could not submit review."); }
    finally { setSubmitting(false); }
  };

  if (loading) return <main className="container-shell py-10"><Skeleton className="h-96 w-full" /></main>;
  if (!item) return <main className="container-shell py-20 text-center"><h1 className="text-2xl font-bold">Listing not found</h1></main>;
  const img = item.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=80&auto=format&fit=crop";
  const category = typeof item.category === "object" ? item.category?.name : "";
  const rating = Number(item.averageRating ?? item.rating ?? 0);
  const reviewCount = Number(item.reviewCount ?? item.reviewsCount ?? reviews.length);

  return (
    <main className="container-shell py-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800">
            <Image src={img} alt={item.title} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-brand">{category}</p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{item.title}</h1>
            <button onClick={toggleWish} className={`btn-outline px-3 py-2 ${adminBlocked ? "cursor-not-allowed opacity-60" : ""}`} aria-disabled={adminBlocked} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}>
              <Heart className="h-4 w-4" fill={wished ? "currentColor" : "none"} />
            </button>
          </div>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{item.description}</p>
          <div className="mt-3 flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            {[1,2,3,4,5].map((s) => <Star key={s} className={`h-4 w-4 ${rating >= s ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"}`} />)}
            <span className="ml-1">{rating > 0 ? rating.toFixed(1) : "New"}</span>
            {reviewCount > 0 && <span>({reviewCount} reviews)</span>}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div className="card p-4"><p className="text-slate-500">Price</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{item.price != null ? formatBDT(item.price) : "Price N/A"}</p></div>
            <div className="card p-4"><p className="text-slate-500">Condition</p><p className="font-semibold capitalize">{item.condition}</p></div>
            <div className="card p-4"><p className="text-slate-500">Location</p><p className="font-semibold">{item.location}</p></div>
            <div className="card p-4"><p className="text-slate-500">Views</p><p className="font-semibold">{item.views || 0}</p></div>
          </div>
          <details className="card mt-6 max-w-sm p-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
              <span>Owner</span>
              <span aria-hidden="true">&gt;</span>
            </summary>
            <div className="border-t border-emerald-100 px-4 py-3 text-sm dark:border-emerald-900/40">
              {isOwner && <p className="mb-3 rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">It&apos;s your product</p>}
              <p className="text-slate-500 dark:text-slate-400">Name: <span className="font-semibold text-slate-900 dark:text-white">{String((seller as any).name || "—")}</span></p>
              <p className="text-slate-500 dark:text-slate-400">Email: <span className="font-semibold text-slate-900 dark:text-white">{ownerEmail}</span></p>
              <p className="text-slate-500 dark:text-slate-400">Phone/Number: <span className="font-semibold text-slate-900 dark:text-white">{ownerPhone}</span></p>
            </div>
          </details>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={orderNow} disabled={ordering || isOwner} aria-disabled={adminBlocked} className={`btn-primary disabled:cursor-not-allowed disabled:opacity-60 ${adminBlocked ? "cursor-not-allowed opacity-60" : ""}`}>{adminBlocked ? "Sorry Admin" : isOwner ? "It's your product" : ordering ? "Creating order..." : "Buy Now"}</button>
            <button onClick={()=>router.push("/listings")} className="btn-outline">Back to Listings</button>
          </div>
          <p className="mt-4 text-xs text-slate-500">Orders are priced server-side. Payment is verified before confirming.</p>
        </div>
      </div>

      <section className="mt-12 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          <h2 className="font-display text-2xl font-bold">Reviews</h2>
          <div className="mt-4 space-y-4">
            {reviews.length ? reviews.map((r, i) => {
              const reviewer = r.reviewer || {};
              const reviewDate = r.createdAt ? new Date(r.createdAt) : null;
              return (
                <div key={r._id || i} className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={{ name: reviewer.name || "Community Member", photo: reviewer.photo, avatar: reviewer.avatar }} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{reviewer.name || "Community Member"}{String(reviewer.role || "").toLowerCase() === "admin" && <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand dark:bg-brand/20 dark:text-teal-200">[Admin]</span>}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{reviewDate && !Number.isNaN(reviewDate.getTime()) ? reviewDate.toLocaleDateString() : ""}</p>
                      </div>
                    </div>
                    <span className="text-sm text-amber-500">{"★".repeat(Number(r.rating) || 0)}{"☆".repeat(Math.max(0, 5 - (Number(r.rating) || 0)))}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.comment || "No comment provided."}</p>
                </div>
              );
            }) : <p className="text-sm text-slate-500">No reviews yet. Be the first to share your experience.</p>}
          </div>
        </div>
        <form onSubmit={submitReview} className="card h-fit p-6">
          <h3 className="font-semibold">Write a review</h3>
          <p className="mt-1 text-xs text-slate-500">Share your experience with this listing.</p>
          <label className="label mt-4">Rating</label>
          <select className="input" value={reviewForm.rating} onChange={e=>setReviewForm({...reviewForm,rating:Number(e.target.value)})}>
            {[5,4,3,2,1].map(n=><option key={n} value={n}>{n} star{n>1?"s":""}</option>)}
          </select>
          <label className="label mt-4">Comment</label>
          <textarea className="input min-h-24" required value={reviewForm.comment} onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})} placeholder="Share your experience..." />
          <button disabled={submitting} className="btn-primary mt-4 w-full">{submitting ? "Submitting..." : "Submit Review"}</button>
        </form>
      </section>
    </main>
  );
}