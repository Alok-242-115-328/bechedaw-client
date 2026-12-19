"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Search, User, LogOut, LayoutDashboard, ShoppingBag, List, Moon, Sun } from "lucide-react";
import { dashboardHrefFor, profileHrefFor, roleLabel, useAuth } from "@/hooks/useAuth";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { authClient, clearToken } from "@/lib/auth-client";
import { useTheme } from "next-themes";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => { setMenuOpen(false); setOpen(false); }, [pathname]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/listings?search=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  const logout = async () => {
    await authClient.signOut().catch(() => {});
    clearToken();
    window.location.href = "/";
  };

  const dashHref = dashboardHrefFor(user);
  const profileHref = profileHrefFor(user);
  const isDark = mounted && theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur dark:bg-slate-950/90 dark:border-slate-800">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-display text-2xl font-bold tracking-tight text-brand">
          Bechedaw<span className="text-ink dark:text-slate-100">.com</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium ${
                pathname === l.href
                  ? "text-brand"
                  : "text-slate-700 hover:text-brand dark:text-slate-300 dark:hover:text-teal-300"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSearch} className="hidden md:flex items-center gap-2">
          <div className="relative">
           
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search pre-owned goods..."
              className="input w-64 !pl-9 py-2"
              //className="input w-64 !pl-9 py-2 flex items-center"
              
              suppressHydrationWarning
            />
          </div>
        </form>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            suppressHydrationWarning
            aria-label="Toggle theme"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {mounted ? (isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />) : <span className="h-4 w-4" />}
          </button>

          {!user ? (
            <>
              <Link href="/login" className="btn-outline py-2">Login</Link>
              <Link href="/register" className="btn-primary py-2">Register</Link>
            </>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium dark:border-slate-700 dark:text-slate-100"
              >
                <UserAvatar user={user} size="sm" />
                <span className="text-left leading-tight">
                  <span className="block">{user.name?.split(" ")[0] || "Profile"}</span>
                  <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                    {roleLabel(user.role)}
                  </span>
                </span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-1 w-52 rounded-xl border bg-white p-2 shadow-soft dark:bg-slate-900 dark:border-slate-800"
                >
                  <Link
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                    href={dashHref}
                  >
                    <LayoutDashboard className="h-4 w-4" />Dashboard
                  </Link>
                  {user.role === "seller" && (
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      href="/dashboard/seller/listings"
                    >
                      <List className="h-4 w-4" />My Listings
                    </Link>
                  )}
                  {user.role === "buyer" && (
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      href="/dashboard/user/orders"
                    >
                      <ShoppingBag className="h-4 w-4" />My Orders
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      href="/dashboard/admin/users"
                    >
                      <User className="h-4 w-4" />Manage Users
                    </Link>
                  )}
                  <Link
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                    href={profileHref}
                  >
                    <User className="h-4 w-4" />Profile Settings
                  </Link>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 text-red-600 dark:hover:bg-slate-800"
                  >
                    <LogOut className="h-4 w-4" />Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            suppressHydrationWarning
            aria-label="Toggle theme"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="rounded-lg border p-2 dark:border-slate-700"
          >
            {mounted ? (isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />) : <span className="h-5 w-5 block" />}
          </button>
          <button
            className="rounded-lg border p-2 dark:border-slate-700"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-white lg:hidden dark:bg-slate-950 dark:border-slate-800">
          <div className="container-shell py-4 space-y-3">
            <form onSubmit={onSearch} className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search..."
               className="input !pl-9"
                suppressHydrationWarning
              />
            </form>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {l.label}
              </Link>
            ))}
            {!user ? (
              <div className="flex gap-2 pt-2">
                <Link href="/login" className="btn-outline flex-1">Login</Link>
                <Link href="/register" className="btn-primary flex-1">Register</Link>
              </div>
            ) : (
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2">
                  <UserAvatar user={user} size="sm" />
                  <div>
                    <p className="text-sm font-medium">{user.name || "Profile"}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {roleLabel(user.role)}
                    </p>
                  </div>
                </div>
                <Link href={dashHref} className="block text-sm">Dashboard</Link>
                <Link href={profileHref} className="block text-sm">Profile Settings</Link>
                <button onClick={logout} className="text-sm text-red-600">Logout</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}