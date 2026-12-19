import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="container-shell py-24 text-center">
      <p className="text-sm font-semibold text-red-600">403</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-slate-900">Unauthorized</h1>
      <p className="mt-3 text-slate-600">You donâ€™t have permission to access this page.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Go Home</Link>
        <Link href="/login" className="btn-outline">Login</Link>
      </div>
    </main>
  );
}

