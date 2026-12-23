"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { APP_URL } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: form.email,
        password: form.password,
        callbackURL: `${window.location.origin}/auth/callback`,
      });
      if (error) throw new Error(error.message || "Login failed");
      toast.success("Logged in");
      router.push("/");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async () => {
    setGLoading(true);
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("bec_google_toast_pending", "1");
      }
      const baseUrl = (APP_URL || window.location.origin).replace(/\/$/, "");
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${baseUrl}/dashboard/user?googleAuth=1`,
      });
    } catch (err: any) {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("bec_google_toast_pending");
      }
      toast.error(err.message || "Google login failed");
      setGLoading(false);
    }
  };

  return (
    <main className="container-shell py-14 sm:py-16">
      <div className="mx-auto max-w-md">
        {/* Glowing animated border wrapper */}
        <div className="relative overflow-hidden rounded-3xl p-[2.5px] shadow-[0_0_32px_rgba(16,185,129,0.25)]">
          <div
            aria-hidden="true"
            className="login-border-spinner pointer-events-none absolute -inset-[120%]"
          />

          <div className="card relative rounded-[22px] bg-white/95 p-6 backdrop-blur-md dark:bg-slate-950/95 sm:p-8">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Login to buy, sell, and manage your account.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  className="input transition focus:ring-2 focus:ring-emerald-400/50"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    className="input pr-12 transition focus:ring-2 focus:ring-emerald-400/50"
                    type={showPassword ? "text" : "password"}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
                      showPassword
                        ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                        : "border-slate-300/70 bg-slate-100/80 text-slate-600 hover:border-emerald-400/50 hover:text-emerald-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                    }`}
                  >
                    {showPassword ? (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path
                          d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M14.12 14.12a3 3 0 1 1-4.24-4.24"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M1 1l22 22"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path
                          d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button disabled={loading} className="btn-primary w-full py-2.5 font-bold">
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            {/* Divider + Google login at the bottom with greenish water gradient */}
            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              OR
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={googleLogin}
              disabled={gLoading}
              className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/20 via-teal-400/25 to-cyan-500/20 px-4 py-3 text-sm font-bold text-emerald-950 shadow-[0_8px_24px_rgba(16,185,129,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[0_12px_30px_rgba(20,184,166,0.35)] disabled:opacity-70 dark:text-emerald-100"
            >
              <span
                aria-hidden="true"
                className="login-water-shimmer pointer-events-none absolute inset-0 opacity-70"
              />
              <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm">
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.9z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.61H1.29A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.98-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.98 3.1c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
              </span>
              <span className="relative z-10">
                {gLoading ? "Connecting..." : "Continue with Google"}
              </span>
            </button>

            <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
              No account?{" "}
              <Link
                href="/register"
                className="font-semibold text-brand hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes loginBorderSpin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              .login-border-spinner {
                background: conic-gradient(
                  from 0deg,
                  transparent 0deg,
                  rgba(16,185,129,0.2) 65deg,
                  #10b981 120deg,
                  #38bdf8 165deg,
                  transparent 220deg,
                  rgba(20,184,166,0.25) 295deg,
                  #34d399 340deg,
                  transparent 360deg
                );
                animation: loginBorderSpin 5.5s linear infinite;
              }
              @keyframes loginWaterShimmer {
                0% { transform: translateX(-65%) skewX(-18deg); }
                50% { transform: translateX(65%) skewX(-18deg); }
                100% { transform: translateX(-65%) skewX(-18deg); }
              }
              .login-water-shimmer {
                background: linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(167,243,208,0.45) 45%,
                  rgba(103,232,249,0.4) 55%,
                  transparent 100%
                );
                animation: loginWaterShimmer 3.8s ease-in-out infinite;
              }
            `,
          }}
        />
      </div>
    </main>
  );
}