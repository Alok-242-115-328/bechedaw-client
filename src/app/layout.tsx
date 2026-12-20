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

const BG_PHOTOS = [
  "/bechedaw-3d-1.jpg",
  "/bechedaw-3d-2.jpg",
  "/bechedaw-3d-3.jpg",
  "/bechedaw-3d-4.jpg",
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${body.variable} ${display.variable} relative min-h-screen overflow-x-clip`}
      >
        <ThemeProvider>
          {/* Moving 3D Photos + Subtle Top-to-Bottom/Right Green Glow (No extra exports) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          >
            <style
              dangerouslySetInnerHTML={{
                __html: `
                  @keyframes becBgLtr {
                    0% { opacity: 0; transform: translate3d(-6%, 0, 0) scale(1.06); }
                    8%, 22% { opacity: 1; }
                    30%, 100% { opacity: 0; transform: translate3d(6%, 0, 0) scale(1.04); }
                  }
                  @keyframes becBgRtl {
                    0% { opacity: 0; transform: translate3d(6%, 0, 0) scale(1.06); }
                    8%, 22% { opacity: 1; }
                    30%, 100% { opacity: 0; transform: translate3d(-6%, 0, 0) scale(1.04); }
                  }
                  @keyframes becGreenSweep {
                    0%, 100% { transform: translate3d(-8%, -12%, 0); }
                    50% { transform: translate3d(14%, 14%, 0); }
                  }
                `,
              }}
            />

            {BG_PHOTOS.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                style={{
                  animation: `${i % 2 === 0 ? "becBgLtr" : "becBgRtl"} 32s ease-in-out infinite`,
                  animationDelay: `${i * 8}s`,
                }}
                className="absolute inset-0 h-full w-full object-cover opacity-35 dark:opacity-45"
              />
            ))}

            {/* Soft green effect moving from top-right / top-down */}
            <div
              style={{ animation: "becGreenSweep 18s ease-in-out infinite" }}
              className="absolute -top-32 right-0 h-[460px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,transparent_70%)] blur-2xl"
            />
          </div>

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