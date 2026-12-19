"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, BadgeDollarSign, Search, Camera, MessageSquare, Handshake, Lock, Star, Bot, BadgeCheck } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Listing, Category } from "@/types";
import { ListingCard } from "@/components/ui/ListingCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

const steps = [
  { icon: Camera, title: "List your item", desc: "Post your pre-owned item with photos and details." },
  { icon: Search, title: "Buyers discover", desc: "Shoppers find it with search, filters, and categories." },
  { icon: MessageSquare, title: "Connect safely", desc: "Order and communicate with clear status tracking." },
  { icon: Handshake, title: "Complete the deal", desc: "Pay securely and close the deal with confidence." },
];

const fallbackTestimonials = [
  { name: "Nadia Rahman", role: "Buyer", quote: "Found a like-new laptop at half price. The filters made it easy." },
  { name: "Tanvir Hasan", role: "Seller", quote: "Listed my old phone and sold it in two days. Smooth process." },
  { name: "Mitu Akter", role: "Buyer", quote: "I love giving items a second life. Bechedaw feels trustworthy." },
];

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiGet<{ data: Listing[] }>("/api/listings?limit=8&sort=newest").then((r) => r.data).catch(() => []),
      apiGet<{ data: Category[] }>("/api/categories").then((r) => r.data).catch(() => []),
      apiGet<{ data: any[] }>("/api/reviews?limit=3").then((r) => (r.data || []).map((x: any) => ({ name: x.reviewer?.name || "Community Member", role: "Verified User", quote: x.comment || "Great marketplace experience." }))).catch(() => []),
    ]).then(([l, c, t]) => { setListings(l); setCategories(c.slice(0, 8)); if (t.length) setTestimonials(t.slice(0,3)); }).finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#d1fae5,_#fafaf9_45%,_#fff_100%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.18),_rgba(2,6,23,0.98)_45%,_#020617_100%)]">
        <div className="container-shell grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex rounded-full bg-white/90 border border-emerald-200 px-4 py-1.5 text-xs font-semibold text-brand dark:bg-slate-900/70 dark:border-emerald-800/60 dark:text-emerald-300">Community marketplace for pre-owned goods</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-slate-900 dark:text-white sm:text-5xl">
              Give great things a <span className="text-brand">second life</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base text-slate-600 dark:text-slate-300">
              Buy and sell pre-owned items in your community. Save money, earn from unused goods, and reduce waste with Bechedaw.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/become-seller" className="btn-primary">Start Selling <ArrowRight className="ml-2 h-4 w-4" /></Link>
              <Link href="/listings" className="btn-outline border-slate-400/80 bg-white/70 text-slate-900 shadow-sm hover:bg-white dark:border-teal-300/40 dark:bg-slate-900/40 dark:text-teal-50 dark:hover:bg-slate-800/80">Explore Listings</Link>
            </div>
            <div className="mt-8 flex gap-8 text-sm text-slate-600 dark:text-slate-300">
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">8k+</p>Items listed</div>
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">5k+</p>Community members</div>
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">Safe</p>Admin-moderated</div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative">
            <div className="card overflow-hidden p-3">
              <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80&auto=format&fit=crop" alt="Marketplace" className="h-[420px] w-full rounded-xl object-cover" />
            </div>
            <div className="absolute -bottom-4 -left-2 card p-4 bg-white/95 dark:bg-slate-900/95">
              <p className="text-xs text-slate-500">Trusted by local communities</p>
              <p className="font-semibold text-slate-900 dark:text-white">Buy smart. Sell easy.</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-shell py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand">Featured listings</p>
            <h2 className="mt-1 font-display text-3xl font-bold">Fresh finds from the community</h2>
          </div>
          <Link href="/listings" className="text-sm font-semibold text-brand hover:underline">View all</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card overflow-hidden"><Skeleton className="aspect-[4/3] w-full rounded-none" /><div className="p-4 space-y-2"><Skeleton className="h-3 w-20" /><Skeleton className="h-5 w-full" /><Skeleton className="h-4 w-2/3" /></div></div>
          )) : listings.length ? listings.slice(0, 8).map((item) => <ListingCard key={item._id} item={item} />)
            : <div className="sm:col-span-2 lg:col-span-4"><EmptyState title="No listings yet" description="Approved listings will appear here. Be the first to sell!" /></div>}
        </div>
      </section>

      <section className="bg-white/70 py-16 border-y border-emerald-100/70 dark:bg-slate-900/50 dark:border-emerald-900/30">
        <div className="container-shell">
          <p className="text-sm font-semibold text-brand text-center">How Bechedaw works</p>
          <h2 className="mt-1 text-center font-display text-3xl font-bold">Simple, safe, and community-first</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => { const Icon = s.icon; return (
              <motion.div key={s.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand"><Icon className="h-5 w-5" /></div>
                <p className="mt-4 text-xs font-semibold text-slate-400">STEP {i + 1}</p>
                <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
              </motion.div>
            ); })}
          </div>
        </div>
      </section>

      <section className="container-shell py-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold text-brand">Popular categories</p>
            <h2 className="mt-1 font-display text-3xl font-bold">Browse by what you need</h2>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-brand hover:underline">All categories</Link>
        </div>
        <div className="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4">
          {(categories.length ? categories : [{ _id: "1", name: "Electronics", slug: "electronics" }, { _id: "2", name: "Furniture", slug: "furniture" }, { _id: "3", name: "Fashion", slug: "fashion" }, { _id: "4", name: "Books", slug: "books" }]).map((c) => (
            <Link key={c._id} href={`/listings?category=${c._id}`} className="card p-5 hover:border-brand/30 hover:-translate-y-0.5 transition">
              <div className="h-10 w-10 rounded-xl bg-brand-light flex items-center justify-center text-brand font-bold">{c.name.charAt(0)}</div>
              <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{c.name}</h3>
              <p className="text-sm text-slate-500">Explore pre-owned deals</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 py-16 text-white">
        <div className="container-shell grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <p className="text-sm font-semibold text-teal-300">Why choose Bechedaw</p>
            <h2 className="mt-2 font-display text-3xl font-bold">A marketplace built on trust</h2>
            <p className="mt-4 text-slate-300">We combine community values with practical moderation so buying and selling pre-owned goods feels safe and simple.</p>
            <div className="mt-8 space-y-4">
              {[
                { icon: BadgeCheck, t: "Verified Sellers", d: "Seller accounts are reviewed by admins before they can list." },
                { icon: ShieldCheck, t: "Moderated Listings", d: "Listings are checked so shoppers see trustworthy items." },
                { icon: Lock, t: "Secure Payments", d: "Payments are verified server-side before orders are confirmed." },
                { icon: Star, t: "Community Reviews", d: "Real buyer and seller feedback helps you decide with confidence." },
                { icon: Bot, t: "AI Shopping Assistant", d: "Ask Bechedaw for real recommendations, categories, and FAQs." },
              ].map((f) => { const Icon = f.icon; return (
                <div key={f.t} className="flex gap-4"><div className="mt-1 rounded-lg bg-white/10 p-2 text-teal-300"><Icon className="h-5 w-5" /></div><div><h3 className="font-semibold">{f.t}</h3><p className="text-sm text-slate-300">{f.d}</p></div></div>
              ); })}
            </div>
          </div>
          <div className="card bg-white/5 border-white/10 p-8">
            <h3 className="font-display text-2xl font-bold">Ready to declutter and earn?</h3>
            <p className="mt-3 text-slate-300">Create a seller account, get approved, and list your first item in minutes.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/register?intent=sell" className="btn-primary">Start Selling</Link>
              <Link href="/about" className="btn-outline border-white/20 text-white hover:bg-white/10">Learn more</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-16">
        <p className="text-sm font-semibold text-brand text-center">Testimonials</p>
        <h2 className="mt-1 text-center font-display text-3xl font-bold">Loved by the community</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-6">
              <p className="text-slate-700 dark:text-slate-300">“{t.quote}”</p>
              <div className="mt-5">
                <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-sm text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-shell pb-8">
        <div className="card border-emerald-700/30 bg-brand px-8 py-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Have something to sell?</h2>
            <p className="mt-2 text-teal-100">Turn your unused items into cash and help someone find a great deal.</p>
          </div>
          <Link href="/become-seller" className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand hover:bg-teal-50">Become a Seller</Link>
        </div>
      </section>
    </main>
  );
}



