"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun, User } from "lucide-react";
import { profileHrefFor, roleLabel, useAuth } from "@/hooks/useAuth";
import { UserAvatar } from "@/components/ui/UserAvatar";

export function DashboardHeader({ title }: { title?: string }) {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const profileHref = profileHrefFor(user);

  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {title || "Dashboard"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your Bechedaw activity.
        </p>
      </div>
      <div className="flex items-center gap-2">
        {user && (
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 dark:border-slate-700 sm:flex">
            <UserAvatar user={user} size="sm" />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {user.name || "Profile"}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {roleLabel(user.role)}
              </p>
            </div>
          </div>
        )}
        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="btn-outline px-3 py-2"
        >
          {mounted ? (
            theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )
          ) : (
            <span className="inline-block h-4 w-4" />
          )}
        </button>
        <Link href={profileHref} className="btn-outline px-3 py-2" aria-label="Profile">
          <User className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}