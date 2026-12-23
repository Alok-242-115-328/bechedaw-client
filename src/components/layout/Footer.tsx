"use client";
import Link from "next/link";
import { useRoleGuards } from "@/lib/roleGuards";

function XLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const { sellerBlocked, guardSellerAction } = useRoleGuards();
  return (
    <footer className="mt-16 border-t bg-slate-950 text-slate-200">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl font-bold text-white">
            <span className="bec-footer-glow text-emerald-400">Bechedaw</span>
            <span className="text-brand-light">.com</span>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            A trusted community marketplace for pre-owned goods. Buy smart, sell easy, reduce waste.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white">Quick Links</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li>
              <Link
                href="/become-a-seller"
                onClick={(e) => { if (guardSellerAction(e)) return; }}
                aria-disabled={sellerBlocked}
                className={`hover:text-white ${sellerBlocked ? "cursor-not-allowed opacity-60" : ""}`}
              >
                Become a Seller
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Company</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/about" className="hover:text-white">About</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
          </ul>
          <div className="mt-4 text-sm text-slate-400">
            <p>support@bechedaw.com</p>
            <p>+880 1700-000000</p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white">Newsletter</h4>
          <p className="mt-3 text-sm text-slate-400">Get deals and marketplace updates. (UI only)</p>
          <form className="mt-4 flex gap-2">
            <input
              suppressHydrationWarning
              className="input bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
              placeholder="Email address"
            />
            <button suppressHydrationWarning type="button" className="btn-primary px-4">Join</button>
          </form>
          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://x.com"
              aria-label="X"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-white hover:border-slate-500"
            >
              <XLogo />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes becFooterGlow {
              0%, 100% {
                filter: drop-shadow(0 0 6px rgba(16, 185, 129, 0.75));
              }
              50% {
                filter: drop-shadow(0 0 16px rgba(52, 211, 153, 1));
              }
            }
            .bec-footer-glow {
              animation: becFooterGlow 2.2s ease-in-out infinite;
            }
          `,
        }}
      />
    </footer>
  );
}