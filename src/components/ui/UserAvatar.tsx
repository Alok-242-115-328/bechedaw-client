"use client";
import { useEffect, useState } from "react";

type AvatarUser = { name?: string; photo?: string; avatar?: string } | null | undefined;

export function UserAvatar({ user, size = "md", className = "" }: { user?: AvatarUser; size?: "sm" | "md" | "lg"; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = String(user?.photo || user?.avatar || "").trim();
  const initials = (user?.name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "U";
  const sizeClass = size === "sm" ? "h-8 w-8 text-[11px]" : size === "lg" ? "h-20 w-20 text-2xl" : "h-10 w-10 text-sm";

  useEffect(() => setFailed(false), [src]);

  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 font-semibold text-brand dark:bg-brand/20 dark:text-teal-200 ${sizeClass} ${className}`}>
      {src && !failed ? (
        <img src={src} alt={user?.name ? `${user.name}'s profile photo` : "Profile photo"} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        initials
      )}
    </span>
  );
}
