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
                @keyframes becCornerDepth {
                  0% {
                    background-position: 0% 0%;
                    opacity: 0.88;
                  }
                  25% {
                    background-position: 100% 0%;
                    opacity: 1;
                  }
                  50% {
                    background-position: 100% 100%;
                    opacity: 0.92;
                  }
                  75% {
                    background-position: 0% 100%;
                    opacity: 1;
                  }
                  100% {
                    background-position: 0% 0%;
                    opacity: 0.88;
                  }
                }
              `,
            }}
          />

          {/* Corner-to-corner multi-color depth wave (Deep Green + Light Blue + Pink + Purple) */}
          <div
            aria-hidden="true"
            style={{
              backgroundSize: "300% 300%",
              animation: "becCornerDepth 7s ease-in-out infinite",
            }}
            className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(135deg,rgba(6,78,59,0.42)_0%,rgba(15,23,42,0.44)_24%,rgba(56,189,248,0.28)_48%,rgba(236,72,153,0.24)_70%,rgba(147,51,234,0.30)_86%,rgba(5,46,22,0.42)_100%)] dark:bg-[linear-gradient(135deg,rgba(6,78,59,0.48)_0%,rgba(14,165,233,0.26)_26%,rgba(236,72,153,0.20)_50%,rgba(147,51,234,0.28)_74%,rgba(6,95,70,0.42)_100%)]"
          />

          <Navbar />
          <div className="relative z-10 min-h-[calc(100vh-4rem)] bg-[radial-gradient(700px_260px_at_80%_0%,rgba(15,23,42,0.22),transparent_68%)] dark:bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.10),transparent_65%)]">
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