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
                @keyframes becDepthWave {
                  0% {
                    background-position: 0% 50%;
                    opacity: 0.72;
                  }
                  25% {
                    background-position: 38% 50%;
                    opacity: 0.95;
                  }
                  50% {
                    background-position: 75% 50%;
                    opacity: 1;
                  }
                  75% {
                    background-position: 100% 50%;
                    opacity: 0.88;
                  }
                  100% {
                    background-position: 0% 50%;
                    opacity: 0.72;
                  }
                }
              `,
            }}
          />

          {/* Left-to-right color depth sweep (emerald -> deep blue -> normal blue) */}
          <div
            aria-hidden="true"
            style={{
              backgroundSize: "260% 100%",
              animation: "becDepthWave 14s ease-in-out infinite",
            }}
            className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(90deg,rgba(16,185,129,0.08)_0%,rgba(16,185,129,0.18)_22%,rgba(14,116,144,0.22)_46%,rgba(30,58,138,0.34)_72%,rgba(59,130,246,0.18)_90%,rgba(16,185,129,0.10)_100%)] dark:bg-[linear-gradient(90deg,rgba(16,185,129,0.10)_0%,rgba(16,185,129,0.22)_24%,rgba(15,118,110,0.28)_48%,rgba(23,37,84,0.48)_74%,rgba(37,99,235,0.24)_92%,rgba(16,185,129,0.12)_100%)]"
          />

          <Navbar />
          <div className="relative z-10 min-h-[calc(100vh-4rem)] bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.06),transparent_65%)] dark:bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.08),transparent_65%)]">
            {children}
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