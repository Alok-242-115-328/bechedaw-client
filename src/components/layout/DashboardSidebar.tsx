"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, Users, FolderTree, CreditCard, Star, BadgeCheck, BarChart3, User, Heart, PlusCircle, ReceiptText, Store } from "lucide-react";
import { roleLabel, useAuth } from "@/hooks/useAuth";
import { useRoleGuards } from "@/lib/roleGuards";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { DashboardRole } from "@/types";

const menus: Record<string, { href: string; label: string; icon: any }[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "Sales / Orders", icon: ReceiptText },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/users", label: "Users/Sellers", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: BadgeCheck },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  ],
};

export function DashboardSidebar({ role }: { role: DashboardRole }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { sellerBlocked, guardSellerAction } = useRoleGuards();
  const items = menus[role === "buyer" ? "user" : role];
  return (
    <aside className="card p-4 h-fit lg:sticky lg:top-20">
      <div className="mb-4 flex items-center gap-3 border-b border-slate-100 px-3 pb-4 dark:border-slate-800">
        <UserAvatar user={user} size="sm" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name || "Profile"}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabel(role)}</p>
        </div>
      </div>
      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{roleLabel(role)} dashboard</p>
      <nav className="space-y-1">
        {items.map((item) => { const Icon = item.icon; const active = pathname === item.href; const blocked = item.label === "Become a Seller" && sellerBlocked; return (
          <Link key={item.href} href={item.href} onClick={(e) => { if (blocked) guardSellerAction(e); }} aria-disabled={blocked} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-brand text-white" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"} ${blocked ? "cursor-not-allowed opacity-60" : ""}`}>
            <Icon className="h-4 w-4" /> {item.label}
          </Link>
        ); })}
      </nav>
    </aside>
  );
}
