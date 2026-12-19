"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import type { Category } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ apiGet<{data:Category[]}>("/api/categories").then(r=>setCats(r.data)).catch(()=>{}).finally(()=>setLoading(false)); },[]);
  return (
    <main className="container-shell py-10">
      <h1 className="font-display text-3xl font-bold">Categories</h1>
      <p className="mt-2 text-slate-600">Explore pre-owned items by category.</p>
      <div className="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4">
        {loading ? Array.from({length:8}).map((_,i)=><Skeleton key={i} className="h-28 w-full" />) :
          cats.map(c => (
            <Link key={c._id} href={`/listings?category=${c._id}`} className="card p-6 hover:border-brand/30 transition">
              <div className="h-10 w-10 rounded-xl bg-brand-light flex items-center justify-center text-brand font-bold">{c.name[0]}</div>
              <h3 className="mt-3 font-semibold">{c.name}</h3>
              <p className="text-sm text-slate-500">Browse listings</p>
            </Link>
          ))}
      </div>
    </main>
  );
}

