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


// ===== Glowing Brand — tilted magnifier with handle (black in light / blue in dark) =====
// ===== Glowing Brand — tilted magnifier with handle (black in light / blue in dark) =====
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


// ===== Glowing Brand — tilted magnifier with handle (black in light / blue in dark) =====
// ===== Glowing Brand — tilted magnifier with handle (black in light / blue in dark) =====
// ===== Glowing Brand — error-free water-level board + smooth lens magnification =====
function GlowingBrand() {
  const brand = "Bechedaw.com";
  const rest = " Trusted Community Marketplace";
  const [step, setStep] = useState(0);

  const scanSteps = 92;
  const returnSteps = 26;
  const totalSteps = scanSteps + returnSteps;

  useEffect(() => {
    const t = setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
    }, 95);
    return () => clearInterval(t);
  }, [totalSteps]);

  const isScanning = step < scanSteps;
  const scanProgress = isScanning ? step / (scanSteps - 1) : 1;
  const returnProgress = isScanning ? 0 : (step - scanSteps) / (returnSteps - 1);

  const lensLeftPercent = isScanning
    ? scanProgress * 100
    : (1 - returnProgress) * 100;

  const arcLiftPx = isScanning
    ? 0
    : -Math.sin(returnProgress * Math.PI) * 32;

  return (
    <section className="container-shell py-8 sm:py-10">
      {/* Outer rotating bluish sparking border */}
      <div className="relative overflow-hidden rounded-2xl p-[2.5px] shadow-[0_0_24px_rgba(56,189,248,0.28)]">
        <div
          aria-hidden="true"
          className="bec-border-spinner pointer-events-none absolute -inset-[120%]"
        />

        {/* Water-level animated colorful board */}
        <div className="bec-water-board relative overflow-hidden rounded-[14px] px-3 py-10 sm:px-8 sm:py-16">
          <div
            aria-hidden="true"
            className="bec-water-wave-back pointer-events-none absolute inset-x-[-20%] -bottom-8 h-[135%]"
          />
          <div
            aria-hidden="true"
            className="bec-water-wave-front pointer-events-none absolute inset-x-[-20%] -bottom-12 h-[125%]"
          />

          <div className="relative z-10 flex items-center justify-center">
            {/* Inner protective text box */}
            <div className="relative rounded-xl border border-emerald-300/60 bg-slate-50/90 px-3 py-3 shadow-lg backdrop-blur-md dark:border-emerald-500/35 dark:bg-slate-950/90 sm:rounded-2xl sm:px-7 sm:py-5">
              <div className="relative inline-block whitespace-nowrap font-display text-[13px] font-extrabold tracking-tight sm:text-xl md:text-2xl lg:text-3xl">
                {/* 1) Base text — static, slightly dimmed only when lens scans */}
                <div className="select-none">
                  <span className="bec-brand-pulse text-emerald-600 dark:text-emerald-400">
                    {brand}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {rest}
                  </span>
                </div>

                {/* 2) Magnified layer — ONLY visible inside the round glass circle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center select-none rounded-xl bg-slate-50 dark:bg-slate-950"
                  style={{
                    opacity: isScanning ? 1 : 0,
                    clipPath: `circle(42px at ${lensLeftPercent}% 50%)`,
                  }}
                >
                  <div
                    className="whitespace-nowrap"
                    style={{
                      transform: "scale(1.42)",
                      transformOrigin: `${lensLeftPercent}% 50%`,
                    }}
                  >
                    <span className="bec-brand-pulse text-emerald-500 dark:text-emerald-300">
                      {brand}
                    </span>
                    <span className="text-slate-950 dark:text-white">
                      {rest}
                    </span>
                  </div>
                </div>

                {/* 3) Magnifying Glass */}
                <div
                  aria-hidden="true"
                  className="lens-wrap pointer-events-none absolute"
                  style={{
                    left: `${lensLeftPercent}%`,
                    top: `calc(50% + ${arcLiftPx}px)`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <svg
                    viewBox="0 0 140 140"
                    className="h-20 w-20 overflow-visible drop-shadow-[0_12px_20px_rgba(15,23,42,0.38)] sm:h-28 sm:w-28 md:h-36 md:w-36"
                  >
                    <defs>
                      <radialGradient id="becGlassFill" cx="35%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.22" />
                        <stop offset="60%" stopColor="#7dd3fc" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.03" />
                      </radialGradient>
                      <linearGradient id="becRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#cbd5e1" />
                        <stop offset="50%" stopColor="#64748b" />
                        <stop offset="100%" stopColor="#334155" />
                      </linearGradient>
                      <linearGradient id="becCollarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#e2e8f0" />
                        <stop offset="100%" stopColor="#64748b" />
                      </linearGradient>
                    </defs>

                    <g transform="rotate(-8 62 62)">
                      <g transform="translate(95 95) rotate(45)">
                        <rect
                          x="-4"
                          y="-7"
                          width="14"
                          height="14"
                          rx="2"
                          fill="url(#becCollarGrad)"
                        />
                        <rect
                          x="9"
                          y="-8"
                          width="44"
                          height="16"
                          rx="8"
                          className="fill-slate-950 dark:fill-blue-500"
                        />
                      </g>

                      <circle
                        cx="60"
                        cy="60"
                        r="42"
                        fill="url(#becGlassFill)"
                        stroke="url(#becRimGrad)"
                        strokeWidth="8"
                      />
                      <path
                        d="M 32 45 A 32 32 0 0 1 62 28"
                        fill="none"
                        stroke="rgba(255,255,255,0.75)"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <style
            dangerouslySetInnerHTML={{
              __html: `
                .bec-water-board {
                  background: linear-gradient(180deg, #064e3b 0%, #0f172a 100%);
                }
                @keyframes becWaterLevelBack {
                  0% { transform: translateX(-6%) translateY(10%) rotate(-2deg); }
                  50% { transform: translateX(6%) translateY(-8%) rotate(2.5deg); }
                  100% { transform: translateX(-6%) translateY(10%) rotate(-2deg); }
                }
                .bec-water-wave-back {
                  border-radius: 42% 48% 36% 44%;
                  background: linear-gradient(90deg, rgba(16,185,129,0.55) 0%, rgba(14,165,233,0.55) 35%, rgba(139,92,246,0.48) 70%, rgba(20,184,166,0.55) 100%);
                  animation: becWaterLevelBack 6.5s ease-in-out infinite;
                }
                @keyframes becWaterLevelFront {
                  0% { transform: translateX(8%) translateY(16%) rotate(3deg); }
                  50% { transform: translateX(-8%) translateY(-4%) rotate(-3deg); }
                  100% { transform: translateX(8%) translateY(16%) rotate(3deg); }
                }
                .bec-water-wave-front {
                  border-radius: 46% 38% 44% 40%;
                  background: linear-gradient(90deg, rgba(56,189,248,0.52) 0%, rgba(16,185,129,0.62) 45%, rgba(236,72,153,0.36) 80%, rgba(6,182,212,0.55) 100%);
                  animation: becWaterLevelFront 4.8s ease-in-out infinite;
                }
                @keyframes becBorderSpin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
                .bec-border-spinner {
                  background: conic-gradient(from 0deg, transparent 0deg, rgba(56,189,248,0.15) 70deg, #38bdf8 125deg, #e0f2fe 145deg, #3b82f6 175deg, transparent 220deg, rgba(56,189,248,0.18) 290deg, #60a5fa 330deg, transparent 360deg);
                  animation: becBorderSpin 4.2s linear infinite;
                }
                @keyframes becBrandPulse {
                  0%, 100% { filter: drop-shadow(0 0 8px rgba(16,185,129,0.72)); }
                  50% { filter: drop-shadow(0 0 18px rgba(16,185,129,1)); }
                }
                .bec-brand-pulse {
                  animation: becBrandPulse 2.2s ease-in-out infinite;
                }
                .lens-wrap {
                  transition: left 0.095s linear, top 0.095s linear;
                  z-index: 30;
                }
              `,
            }}
          />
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