"use client";
import { DashboardShell } from "@/components/layout/DashboardShell";
import BecomeSellerPage from "@/app/(auth)/become-seller/page";

export default function UserBecomeSeller() {
  return (
    <DashboardShell role="user" title="Become a Seller">
      <div className="-mt-8"><BecomeSellerPage /></div>
    </DashboardShell>
  );
}
