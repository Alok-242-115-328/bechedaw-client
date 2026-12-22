"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Search,
  Camera,
  MessageSquare,
  Handshake,
  Lock,
  Star,
  Bot,
  BadgeCheck,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Listing, Category } from "@/types";
import { ListingCard } from "@/components/ui/ListingCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useRoleGuards } from "@/lib/roleGuards";

const heroSlides = [
  { src: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80&auto=format&fit=crop", alt: "Community marketplace checkout", caption: "Buy smart. Sell easy." },
  { src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=80&auto=format&fit=crop", alt: "Pre-owned gadgets and watches", caption: "Give gadgets a second life." },
  { src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&q=80&auto=format&fit=crop", alt: "Pre-owned home furniture", caption: "Quality furniture at local prices." },
  { src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80&auto=format&fit=crop", alt: "Fashion and lifestyle items", caption: "Turn unused items into cash." },
];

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

const CARD_STYLE =
  "border border-emerald-500/40 bg-white/95 shadow-[0_12px_30px_rgba(6,78,59,0.14)] transition-all duration-300 hover:border-emerald-500/80 hover:shadow-[0_16px_38px_rgba(16,185,129,0.22)] dark:border-emerald-500/30 dark:bg-slate-900/90 dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)]";

/* ===== 1. Marquee Slider ===== */
function ProductMarquee({ listings, categories }: { listings: Listing[]; categories: Category[] }) {
  const items = listings.slice(0, 4).map((l: any) => ({
    photo: l.images?.[0] || l.photo || "",
    category: l.category?.name || l.categoryId?.name || categories[0]?.name || "Featured",
    title: l.title,
  }));

  const source = items.length
    ? items
    : [
        { photo: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=60", category: "Electronics", title: "Gadgets" },
        { photo: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&q=60", category: "Furniture", title: "Home" },
        { photo: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=60", category: "Fashion", title: "Style" },
        { photo: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&q=60", category: "Books", title: "Reading" },
      ];

  const loop = [...source, ...source, ...source];

  return (
    <div className="relative overflow-hidden border-y border-emerald-500/30 bg-gradient-to-r from-emerald-50 via-white to-teal-50 py-2 dark:from-emerald-950/40 dark:via-slate-950 dark:to-teal-950/40">
      <div className="marquee-track flex w-max items-center gap-5">
        {loop.map((it, i) => (
          <div key={i} className="flex shrink-0 items-center gap-2 rounded-full border border-emerald-500/30 bg-white/85 px-3 py-1 shadow-sm dark:bg-slate-900/70">
            <img src={it.photo} alt={it.title} className="h-8 w-8 rounded-md object-cover" loading="lazy" />
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">{it.title}</span>
              <span className="text-[10px] text-slate-600 dark:text-slate-400">from {it.category} • Admin Protected</span>
            </div>
            <span className="ml-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
        ))}
      </div>
      <style dangerouslySetInnerHTML={{
        __html: `
          .marquee-track { animation: marqueeScroll 28s linear infinite; }
          @keyframes marqueeScroll { from { transform: translateX(0); } to { transform: translateX(-33.333%); } }
        `,
      }} />
    </div>
  );
}

// ===== Glowing Brand — single line, full-box tilted rain, roaming professional lens =====
// ===== Glowing Brand — big lens with visible handle, mobile 2-line, light/dark variants =====
function GlowingBrand() {
  const brand = "Bechedaw.com";
  const rest = " Trusted Community Marketplace";
  const full = brand + rest;
  const letters = full.split("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [dir, setDir] = useState(1);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveIdx((prev) => {
        const next = prev + dir;
        if (next >= letters.length - 3) { setDir(-1); return letters.length - 3; }
        if (next <= 0) { setDir(1); return 0; }
        return next;
      });
    }, 100);
    return () => clearInterval(t);
  }, [dir, letters.length]);

  // লেন্সের নিচে ৪টি অক্ষর active
  const isActive = (i: number) => i >= activeIdx && i < activeIdx + 4;

  const progress = activeIdx / Math.max(1, letters.length - 4);
  const curveY = Math.sin(progress * Math.PI) * 30;

  return (
    <section className="container-shell py-10">
      <div className="relative">
        {/* outer green glow */}
        <div className="pointer-events-none absolute -inset-5 rounded-[26px] bg-emerald-400/25 blur-2xl dark:bg-emerald-500/25" />
        <div className="pointer-events-none absolute -inset-9 rounded-[34px] bg-emerald-300/20 blur-3xl dark:bg-emerald-400/20" />

        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-300 via-emerald-200 to-teal-300 px-4 py-12 shadow-[0_18px_50px_rgba(6,78,59,0.3)] dark:from-emerald-950/90 dark:via-slate-950 dark:to-teal-950/90 sm:px-6">
          {/* Stars — red in light, green in dark */}
          <div className="pointer-events-none absolute inset-0">
            {Array.from({ length: 22 }).map((_, i) => (
              <span
                key={i}
                className="star-dot"
                style={{
                  left: `${(i * 100) / 22}%`,
                  top: `${(i * 41) % 100}%`,
                  animationDelay: `${(i % 7) * 0.6}s`,
                  animationDuration: `${4 + (i % 5) * 0.8}s`,
                }}
              />
            ))}
          </div>

          {/* Text — mobile: 2 lines, desktop: 1 line */}
          <div className="relative flex items-center justify-center">
            <div className="relative inline-flex flex-wrap items-center justify-center gap-x-1 font-display text-xl font-extrabold tracking-tight sm:flex-nowrap sm:text-3xl md:text-4xl">
              {/* Bechedaw.com — always green glow, + boro hoy lens-এর নিচে */}
              <span className="inline-flex whitespace-nowrap">
                {brand.split("").map((ch, i) => {
                  const active = isActive(i);
                  return (
                    <span
                      key={i}
                      className={`inline-block transition-all duration-150 ${
                        active
                          ? "scale-[1.6] text-emerald-500 dark:text-emerald-300 drop-shadow-[0_0_14px_rgba(16,185,129,0.95)]"
                          : "text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.7)]"
                      }`}
                      style={{ transformOrigin: "center bottom" }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>

              {/* বাকি letters — active হলে বড় (glow নয়) */}
              {rest.split("").map((ch, i) => {
                const idx = brand.length + i;
                const active = isActive(idx);
                return (
                  <span
                    key={idx}
                    className={`inline-block transition-all duration-150 ${
                      ch === " "
                        ? "w-2"
                        : active
                        ? "scale-[1.6] text-slate-900 dark:text-white"
                        : "text-slate-800 dark:text-slate-300"
                    }`}
                    style={{ transformOrigin: "center bottom" }}
                  >
                    {ch}
                  </span>
                );
              })}

              {/* Magnifying Glass — big lens + visible handle */}
              <div
                className="lens-wrap pointer-events-none absolute"
                style={{
                  left: `${progress * 100}%`,
                  top: `calc(50% + ${curveY}px)`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div className="lens-whole">
                  <div className="lens-glass">
                    <span className="lens-highlight" />
                  </div>
                  <span className="lens-handle" />
                </div>
              </div>
            </div>
          </div>

          <style dangerouslySetInnerHTML={{
            __html: `
              /* Stars — red in light, green in dark */
              .star-dot {
                position: absolute;
                width: 4px; height: 4px;
                border-radius: 9999px;
                background: rgba(239,68,68,0.95);
                box-shadow: 0 0 10px rgba(239,68,68,0.9);
                animation: starFloat ease-in-out infinite;
              }
              .dark .star-dot {
                background: rgba(16,185,129,0.95);
                box-shadow: 0 0 10px rgba(16,185,129,0.9);
              }
              @keyframes starFloat {
                0%,100% { transform: translateY(0) scale(0.8); opacity: 0.25; }
                50%     { transform: translateY(-18px) scale(1.4); opacity: 1; }
              }

              .lens-wrap { transition: left 0.1s linear, top 0.1s linear; z-index: 30; }
              .lens-whole { position: relative; width: 128px; height: 128px; }

              /* Big clear lens — no glow */
              .lens-glass {
                position: absolute; inset: 0;
                border-radius: 9999px;
                border: 8px solid #cbd5e1;
                background: radial-gradient(circle at 32% 30%,
                  rgba(255,255,255,0.95),
                  rgba(255,255,255,0.35) 38%,
                  rgba(255,255,255,0.08) 62%,
                  rgba(255,255,255,0.02) 78%);
                box-shadow:
                  0 0 0 3px rgba(148,163,184,0.4),
                  inset 0 0 22px rgba(255,255,255,0.35);
                backdrop-filter: blur(0.5px);
              }
              .dark .lens-glass {
                border-color: #94a3b8;
                background: radial-gradient(circle at 32% 30%,
                  rgba(255,255,255,0.5),
                  rgba(255,255,255,0.12) 45%,
                  rgba(255,255,255,0.03) 70%);
              }
              .lens-highlight {
                position: absolute; left: 22px; top: 18px;
                width: 26px; height: 26px;
                border-radius: 9999px;
                background: rgba(255,255,255,0.95);
                filter: blur(2.5px);
              }

              /* Handle — bigger, always visible, attached */
              .lens-handle {
                position: absolute;
                right: -76px; bottom: -76px;
                width: 104px; height: 20px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #f1f5f9, #94a3b8 45%, #334155 100%);
                box-shadow: 0 6px 14px rgba(0,0,0,0.45), inset 0 1px 2px rgba(255,255,255,0.6);
                transform: rotate(45deg);
                transform-origin: left center;
                z-index: -1;
              }
              .lens-handle::after {
                content: "";
                position: absolute; right: 0; top: 0;
                width: 22px; height: 20px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #475569, #0f172a);
              }
            `,
          }} />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { sellerBlocked, guardSellerAction } = useRoleGuards();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    Promise.all([
      apiGet<{ data: Listing[] }>("/api/listings?limit=8&sort=newest").then((r) => r.data).catch(() => []),
      apiGet<{ data: Category[] }>("/api/categories").then((r) => r.data).catch(() => []),
      apiGet<{ data: any[] }>("/api/reviews?limit=3")
        .then((r) =>
          (r.data || []).map((x: any) => ({
            name: x.reviewer?.name || "Community Member",
            role: "Verified User",
            quote: x.comment || "Great marketplace experience.",
          }))
        )
        .catch(() => []),
    ])
      .then(([l, c, t]) => {
        setListings(l);
        setCategories(c.slice(0, 8));
        if (t.length) setTestimonials(t.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  return (
    <main>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes becBorderSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `,
      }} />

      {/* Marquee */}
      <ProductMarquee listings={listings} categories={categories} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_rgba(209,250,229,0.58),_rgba(250,250,249,0.38)_45%,_transparent_100%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.16),_rgba(2,6,23,0.55)_45%,_transparent_100%)]">
        <div className="container-shell grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex rounded-full border border-emerald-500/40 bg-white/95 px-4 py-1.5 text-xs font-semibold text-brand shadow-sm dark:border-emerald-700/60 dark:bg-slate-900/80 dark:text-emerald-300">
              Community marketplace for pre-owned goods
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-slate-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)] dark:text-white dark:drop-shadow-none sm:text-5xl">
              Give great things a <span className="text-brand dark:text-emerald-400">second life</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base font-medium text-slate-800 dark:text-slate-300">
              Buy and sell pre-owned items in your community. Save money, earn from unused goods, and reduce waste with Bechedaw.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/become-seller" onClick={(e) => { if (guardSellerAction(e)) return; }} aria-disabled={sellerBlocked} className={`btn-primary shadow-md shadow-emerald-900/20 ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}>
                Start Selling <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link href="/listings" className="btn-outline border-emerald-600/50 bg-white/90 text-slate-900 shadow-sm hover:bg-white dark:border-teal-300/40 dark:bg-slate-900/60 dark:text-teal-50 dark:hover:bg-slate-800/80">
                Explore Listings
              </Link>
            </div>
            <div className="mt-8 flex gap-8 text-sm font-medium text-slate-800 dark:text-slate-300">
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">8k+</p>Items listed</div>
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">5k+</p>Community members</div>
              <div><p className="font-display text-2xl font-bold text-slate-900 dark:text-white">Safe</p>Admin-moderated</div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative">
            <div className="relative overflow-hidden rounded-2xl p-[3px] shadow-[0_18px_45px_rgba(6,78,59,0.28)] dark:shadow-[0_18px_45px_rgba(16,185,129,0.22)]">
              <div
                aria-hidden="true"
                style={{
                  animation: "becBorderSpin 4.5s linear infinite",
                  background: "conic-gradient(from 0deg, #10b981, #06b6d4, #3b82f6, #10b981, #059669, #2563eb, #10b981)",
                }}
                className="pointer-events-none absolute -inset-[55%]"
              />
              <div className="relative overflow-hidden rounded-[13px] bg-white p-2.5 dark:bg-slate-950">
                <div className="relative h-[420px] w-full overflow-hidden rounded-xl">
                  {heroSlides.map((slide, idx) => (
                    <img key={slide.src} src={slide.src} alt={slide.alt} className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-in-out ${idx === slideIdx ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />
                  ))}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/60 to-transparent" />
                </div>
                <div className="absolute right-5 bottom-5 flex items-center gap-1.5">
                  {heroSlides.map((_, idx) => (
                    <button key={idx} type="button" onClick={() => setSlideIdx(idx)} aria-label={`Show slide ${idx + 1}`} className={`h-2 rounded-full transition-all duration-300 ${idx === slideIdx ? "w-6 bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]" : "w-2 bg-white/70 hover:bg-white"}`} />
                  ))}
                </div>
              </div>
            </div>
            <div className={`card absolute -bottom-4 -left-2 p-4 ${CARD_STYLE}`}>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Trusted by local communities</p>
              <p className="font-semibold text-slate-900 dark:text-white">{heroSlides[slideIdx].caption}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Glowing Brand */}
      <GlowingBrand />

      {/* Featured Listings */}
      <section className="container-shell py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Featured listings</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">Fresh finds from the community</h2>
          </div>
          <Link href="/listings" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">View all</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`card overflow-hidden ${CARD_STYLE}`}>
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))
          ) : listings.length ? (
            listings.slice(0, 8).map((item) => (
              <div key={item._id} className="rounded-2xl border border-emerald-500/40 bg-white/90 shadow-[0_12px_30px_rgba(6,78,59,0.14)] transition-all duration-300 hover:border-emerald-500/80 dark:border-emerald-500/30 dark:bg-transparent">
                <ListingCard item={item} />
              </div>
            ))
          ) : (
            <div className="sm:col-span-2 lg:col-span-4">
              <EmptyState title="No listings yet" description="Approved listings will appear here. Be the first to sell!" />
            </div>
          )}
        </div>
      </section>

      {/* How Bechedaw works */}
      <section className="border-y border-emerald-500/20 bg-white/55 py-16 backdrop-blur-sm dark:border-emerald-900/40 dark:bg-slate-900/50">
        <div className="container-shell">
          <p className="text-center text-sm font-semibold text-emerald-700 dark:text-emerald-400">How Bechedaw works</p>
          <h2 className="mt-1 text-center font-display text-3xl font-bold text-slate-900 dark:text-white">Simple, safe, and community-first</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={s.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className={`card p-6 ${CARD_STYLE}`}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-brand-light text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">STEP {i + 1}</p>
                  <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{s.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="container-shell py-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Popular categories</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">Browse by what you need</h2>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">All categories</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {(categories.length
            ? categories
            : [
                { _id: "1", name: "Electronics", slug: "electronics" },
                { _id: "2", name: "Furniture", slug: "furniture" },
                { _id: "3", name: "Fashion", slug: "fashion" },
                { _id: "4", name: "Books", slug: "books" },
              ]
          ).map((c) => (
            <Link key={c._id} href={`/listings?category=${c._id}`} className={`card p-5 hover:-translate-y-0.5 ${CARD_STYLE}`}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-brand-light font-bold text-brand">
                {c.name.charAt(0)}
              </div>
              <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{c.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Explore pre-owned deals</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why choose Bechedaw */}
      <section className="border-y border-emerald-500/25 bg-slate-900/92 py-16 text-white backdrop-blur-sm dark:bg-slate-950/88">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-teal-300">Why choose Bechedaw</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">A marketplace built on trust</h2>
            <p className="mt-4 text-slate-300">We combine community values with practical moderation so buying and selling pre-owned goods feels safe and simple.</p>
            <div className="mt-8 space-y-4">
              {[
                { icon: BadgeCheck, t: "Verified Sellers", d: "Seller accounts are reviewed by admins before they can list." },
                { icon: ShieldCheck, t: "Moderated Listings", d: "Listings are checked so shoppers see trustworthy items." },
                { icon: Lock, t: "Secure Payments", d: "Payments are verified server-side before orders are confirmed." },
                { icon: Star, t: "Community Reviews", d: "Real buyer and seller feedback helps you decide with confidence." },
                { icon: Bot, t: "AI Shopping Assistant", d: "Ask Bechedaw for real recommendations, categories, and FAQs." },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.t} className="flex gap-4">
                    <div className="mt-1 rounded-lg border border-emerald-400/50 bg-white/10 p-2 text-teal-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{f.t}</h3>
                      <p className="text-sm text-slate-300">{f.d}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/45 !bg-slate-950/90 p-8 text-white shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
            <h3 className="font-display text-2xl font-bold text-white">Ready to declutter and earn?</h3>
            <p className="mt-3 text-slate-300">Create a seller account, get approved, and list your first item in minutes.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register?intent=sell" onClick={(e) => { if (guardSellerAction(e)) return; }} aria-disabled={sellerBlocked} className={`btn-primary ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}>
                Start Selling
              </Link>
              <Link href="/about" className="btn-outline border-emerald-400/40 text-white hover:bg-white/10">Learn more</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-shell py-16">
        <p className="text-center text-sm font-semibold text-emerald-700 dark:text-emerald-400">Testimonials</p>
        <h2 className="mt-1 text-center font-display text-3xl font-bold text-slate-900 dark:text-white">Loved by the community</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className={`card p-6 ${CARD_STYLE}`}>
              <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-50/90 px-2.5 py-1 dark:bg-emerald-950/60">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400" />
                ))}
              </div>
              <p className="font-medium text-slate-800 dark:text-slate-200">“{t.quote}”</p>
              <div className="mt-5">
                <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container-shell pb-10">
        <div className="card flex flex-col items-start justify-between gap-6 border border-emerald-400/50 bg-brand px-8 py-10 text-white shadow-[0_14px_34px_rgba(6,78,59,0.28)] md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Have something to sell?</h2>
            <p className="mt-2 text-teal-100">Turn your unused items into cash and help someone find a great deal.</p>
          </div>
          <Link
            href="/become-seller"
            onClick={(e) => { if (guardSellerAction(e)) return; }}
            aria-disabled={sellerBlocked}
            className={`inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand shadow-sm hover:bg-teal-50 ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}
          >
            Become a Seller
          </Link>
        </div>
      </section>
    </main>
  );
}