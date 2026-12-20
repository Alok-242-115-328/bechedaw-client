import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AssistantWidget } from "@/components/ui/AssistantWidget";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { RoleSelectionModal } from "@/components/auth/RoleSelectionModal";
import { Toaster } from "react-hot-toast";

const body = Manrope({ subsets: ["latin"], variable: "--font-body" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description: "Buy and sell pre-owned goods in your community.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${body.variable} ${display.variable} relative min-h-screen overflow-x-clip`}
      >
        <ThemeProvider>
          <style
            dangerouslySetInnerHTML={{
              __html: `
                @keyframes becGreenUpDown {
                  0% {
                    transform: translate3d(0, -22%, 0) scaleY(1);
                  }
                  50% {
                    transform: translate3d(0, 24%, 0) scaleY(1.08);
                  }
                  100% {
                    transform: translate3d(0, -22%, 0) scaleY(1);
                  }
                }

                @keyframes becLogoDiagonalDrift {
                  0%, 100% {
                    transform: perspective(700px) rotateY(-12deg) rotateZ(-6deg) translate3d(0, 0, 0);
                  }
                  50% {
                    transform: perspective(700px) rotateY(-6deg) rotateZ(-4deg) translate3d(-10px, -6px, 0);
                  }
                }
              `,
            }}
          />

          {/* Top-layer transparent green effect moving up & down (noticeable speed, click-through) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
          >
            <div
              style={{ animation: "becGreenUpDown 7.5s ease-in-out infinite" }}
              className="h-full w-full bg-[linear-gradient(180deg,rgba(16,185,129,0.16)_0%,rgba(16,185,129,0.03)_35%,rgba(52,211,153,0.18)_62%,rgba(16,185,129,0.04)_100%)] mix-blend-screen dark:mix-blend-plus-lighter"
            />
          </div>

          <Navbar />
          <div className="relative z-10 min-h-[calc(100vh-4rem)] bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.06),transparent_65%)] dark:bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.08),transparent_65%)]">
            {children}
          </div>

          {/* Tilted 3D Bechedaw.com badge just above the footer on the bottom-right */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed right-4 bottom-20 z-30 sm:right-6"
          >
            <div
              style={{ animation: "becLogoDiagonalDrift 5.5s ease-in-out infinite" }}
              className="rounded-2xl border border-emerald-400/40 bg-slate-950/55 px-4 py-2 shadow-[0_12px_32px_rgba(16,185,129,0.28)] backdrop-blur-md dark:bg-slate-900/65"
            >
              <img
                src="/bechedaw-3d-2.jpg"
                alt="Bechedaw.com"
                className="h-9 w-auto rounded-lg object-contain opacity-80 sm:h-11"
              />
            </div>
          </div>

          <Footer />
          <AssistantWidget />
          <RoleSelectionModal />
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}