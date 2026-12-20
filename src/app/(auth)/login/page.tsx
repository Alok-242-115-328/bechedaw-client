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
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: form.email, password: form.password, callbackURL: `${window.location.origin}/auth/callback` });
      if (error) throw new Error(error.message || "Login failed");
      toast.success("Logged in");
      router.push("/");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally { setLoading(false); }
  };

  const googleLogin = async () => {
    setGLoading(true);
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "https://bechedaw-client-ruby.vercel.app/dashboard/user", });
    } catch (err: any) {
      toast.error(err.message || "Google login failed");
      setGLoading(false);
    }
  };

  return (
    <main className="container-shell py-16">
      <div className="mx-auto max-w-md card p-8">
        <h1 className="font-display text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Login to buy, sell, and manage your account.</p>
        <button type="button" onClick={googleLogin} disabled={gLoading} className="btn-outline mt-6 w-full">
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.35 11.1H12v2.8h5.35c-.23 1.3-.93 2.4-1.98 3.14v2.6h3.2c1.88-1.73 2.96-4.28 2.96-7.3 0-.7-.06-1.38-.18-2.04Z"/><path fill="currentColor" d="M12 22c2.7 0 4.96-.9 6.61-2.42l-3.2-2.6c-.9.6-2.05.96-3.41.96-2.62 0-4.84-1.77-5.63-4.15H3.06v2.68A9.996 9.996 0 0 0 12 22Z"/><path fill="currentColor" d="M6.37 13.79A6.01 6.01 0 0 1 6.06 12c0-.62.11-1.22.31-1.79V7.53H3.06A9.996 9.996 0 0 0 2 12c0 1.61.39 3.14 1.06 4.47l3.31-2.68Z"/><path fill="currentColor" d="M12 5.96c1.47 0 2.79.5 3.83 1.49l2.87-2.87C16.95 2.98 14.69 2 12 2A9.996 9.996 0 0 0 3.06 7.53l3.31 2.68c.79-2.38 3.01-4.25 5.63-4.25Z"/></svg>
          {gLoading ? "Connecting..." : "Continue with Google"}
        </button>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
          <div><label className="label">Password</label><input className="input" type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
          <button disabled={loading} className="btn-primary w-full">{loading ? "Logging in..." : "Login"}</button>
        </form>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">No account? <Link href="/register" className="text-brand font-semibold hover:underline">Register</Link></p>
      </div>
    </main>
  );
}
