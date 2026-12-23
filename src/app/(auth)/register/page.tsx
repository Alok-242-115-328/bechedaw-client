"use client";
import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { apiPost, imageFileToDataUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { APP_URL } from "@/lib/config";

function RegisterInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    photo: "",
    intent: (sp.get("intent") === "sell" ? "sell" : "buy") as "buy" | "sell",
  });

  const passwordRules = [
    { label: "6+ characters", met: form.password.length >= 6 },
    { label: "1 uppercase letter", met: /[A-Z]/.test(form.password) },
    { label: "1 lowercase letter", met: /[a-z]/.test(form.password) },
  ];

  const onPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5MB or smaller");
    try {
      const data = await imageFileToDataUrl(f, 512);
      setPhotoPreview(data);
      setForm((p) => ({ ...p, photo: data }));
    } catch {
      toast.error("Could not read image");
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      form.password.length < 6
    ) {
      toast.error("Password needs 6+ chars, 1 uppercase, 1 lowercase");
      return;
    }
    setLoading(true);
    try {
      await apiPost("/api/users/register", {
        ...form,
        photo: form.photo || undefined,
        avatar: form.photo || undefined,
      });
      toast.success(
        form.intent === "sell"
          ? "Account created. Seller status: pending approval."
          : "Account created. You can log in now."
      );
      router.push("/login");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "https://bechedaw-client-ruby.vercel.app/dashboard/user",
      });
    } catch (e: any) {
      toast.error(e.message || "Google sign-in failed");
    }
  };

  const activePhoto = photoPreview || form.photo;

  return (
    <main className="container-shell py-14 sm:py-16">
      <div className="mx-auto max-w-lg">
        {/* Glowing animated border wrapper */}
        <div className="relative overflow-hidden rounded-3xl p-[2.5px] shadow-[0_0_32px_rgba(16,185,129,0.25)]">
          <div
            aria-hidden="true"
            className="reg-border-spinner pointer-events-none absolute -inset-[120%]"
          />

          <div className="card relative rounded-[22px] bg-white/95 p-6 backdrop-blur-md dark:bg-slate-950/95 sm:p-8">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Choose Buy or Sell. Sellers require admin approval before listing.
            </p>

            {/* Upgraded Buy / Sell intent buttons */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1.5 dark:border-slate-800 dark:bg-slate-900/90">
              {(["buy", "sell"] as const).map((v) => {
                const active = form.intent === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setForm({ ...form, intent: v })}
                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 ${
                      active
                        ? v === "buy"
                          ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_18px_rgba(16,185,129,0.45)] scale-[1.01]"
                          : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_0_18px_rgba(245,158,11,0.45)] scale-[1.01]"
                        : "text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        active ? "bg-white animate-pulse" : "bg-slate-400"
                      }`}
                    />
                    {v === "buy" ? "Buy" : "Sell"}
                  </button>
                );
              })}
            </div>

            {/* Registration Form */}
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label">Full name</label>
                <input
                  className="input transition focus:ring-2 focus:ring-emerald-400/50"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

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
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M1 1l22 22" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Live password condition checklist with animated checkmarks */}
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-2.5 dark:border-slate-800 dark:bg-slate-900/70 sm:grid-cols-3">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold transition-all duration-200 ${
                        rule.met
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                          rule.met
                            ? "scale-105 border-emerald-500 bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.65)]"
                            : "border-slate-300 dark:border-slate-600"
                        }`}
                      >
                        {rule.met && (
                          <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M2.2 6.2L4.8 8.8L9.8 3.2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span className="truncate">{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Phone (optional)</label>
                  <input
                    className="input transition focus:ring-2 focus:ring-emerald-400/50"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Address (optional)</label>
                  <input
                    className="input transition focus:ring-2 focus:ring-emerald-400/50"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="label">Profile photo (optional)</label>
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-slate-100 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                    {activePhoto ? (
                      <img
                        src={activePhoto}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      "Photo"
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      className="input transition focus:ring-2 focus:ring-emerald-400/50"
                      placeholder="Image URL (https://...)"
                      value={form.photo.startsWith("data:") ? "" : form.photo}
                      onChange={(e) => {
                        setForm({ ...form, photo: e.target.value });
                        setPhotoPreview("");
                      }}
                    />
                    <div className="flex gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={onPhotoFile}
                      />
                      <button
                        type="button"
                        className="btn-outline py-1.5 text-xs"
                        onClick={() => fileRef.current?.click()}
                      >
                        Pick from device
                      </button>
                      {(form.photo || photoPreview) && (
                        <button
                          type="button"
                          className="text-xs text-slate-500 underline"
                          onClick={() => {
                            setForm({ ...form, photo: "" });
                            setPhotoPreview("");
                            if (fileRef.current) fileRef.current.value = "";
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {form.intent === "sell" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                  Seller accounts start as <b>pending</b>. You can complete your seller
                  application after login.
                </div>
              )}

              <button disabled={loading} className="btn-primary w-full py-2.5 font-bold">
                {loading ? "Creating account..." : "Register"}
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
              onClick={google}
              className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-500/20 via-teal-400/25 to-cyan-500/20 px-4 py-3 text-sm font-bold text-emerald-950 shadow-[0_8px_24px_rgba(16,185,129,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[0_12px_30px_rgba(20,184,166,0.35)] dark:text-emerald-100"
            >
              <span
                aria-hidden="true"
                className="reg-water-shimmer pointer-events-none absolute inset-0 opacity-70"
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
              <span className="relative z-10">Continue with Google</span>
            </button>

            <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes regBorderSpin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              .reg-border-spinner {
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
                animation: regBorderSpin 5.5s linear infinite;
              }
              @keyframes regWaterShimmer {
                0% { transform: translateX(-65%) skewX(-18deg); }
                50% { transform: translateX(65%) skewX(-18deg); }
                100% { transform: translateX(-65%) skewX(-18deg); }
              }
              .reg-water-shimmer {
                background: linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(167,243,208,0.45) 45%,
                  rgba(103,232,249,0.4) 55%,
                  transparent 100%
                );
                animation: regWaterShimmer 3.8s ease-in-out infinite;
              }
            `,
          }}
        />
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="container-shell py-16">Loading...</main>}>
      <RegisterInner />
    </Suspense>
  );
}