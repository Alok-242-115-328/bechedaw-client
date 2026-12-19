import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-shell py-24 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 text-slate-600">The page you are looking for doesn't exist or was moved.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Go Home</Link>
        <Link href="/listings" className="btn-outline">Browse Listings</Link>
      </div>
    </main>
  );
}


