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
  <body suppressHydrationWarning className={`${body.variable} ${display.variable}`}>
        <ThemeProvider>
          <Navbar />
          <div className="min-h-[calc(100vh-4rem)] bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.06),transparent_65%)] dark:bg-[radial-gradient(700px_260px_at_80%_0%,rgba(16,185,129,0.08),transparent_65%)]">{children}</div>
          <Footer />
          <AssistantWidget />
          <RoleSelectionModal />
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
