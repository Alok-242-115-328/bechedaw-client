export default function AboutPage() {
  return (
    <main className="container-shell py-12">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-brand">About Bechedaw</p>
        <h1 className="mt-2 font-display text-4xl font-bold">A community marketplace for smarter reuse</h1>
        <p className="mt-5 text-slate-600">Bechedaw.com helps people buy and sell pre-owned goods safely within their community. We believe good products deserve a second life—and that local trade should be simple, transparent, and trustworthy.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[["Trust", "Admin-reviewed sellers and listings."],["Value","Fair deals for buyers and sellers."],["Sustainability","Less waste through reuse."]].map(([t,d])=>(
            <div key={t} className="card p-5"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></div>
          ))}
        </div>
      </div>
    </main>
  );
}
