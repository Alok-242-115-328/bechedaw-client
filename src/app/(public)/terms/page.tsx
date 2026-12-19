export default function TermsPage() {
  return (
    <main className="container-shell py-12 max-w-3xl">
      <h1 className="font-display text-4xl font-bold">Terms & Conditions</h1>
      <div className="mt-6 space-y-4 text-slate-700 text-sm leading-6">
        <p>Bechedaw.com is a community marketplace for pre-owned goods. By using the platform, you agree to provide accurate information and follow local laws.</p>
        <p><b>Listings:</b> Sellers are responsible for item accuracy. Listings may be reviewed and approved/rejected by admins.</p>
        <p><b>Payments:</b> Payments must be verified server-side. Do not trust client-side price or status displays.</p>
        <p><b>Prohibited items:</b> Illegal, stolen, counterfeit, or unsafe items are not allowed.</p>
        <p><b>Disputes:</b> Contact support for order issues. Admins may take action to protect the community.</p>
      </div>
    </main>
  );
}
