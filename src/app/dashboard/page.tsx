"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "seller") router.replace("/dashboard/seller");
    else router.replace("/dashboard/user");
  }, [user, router]);

  return (
    <div className="container-shell py-16 text-center">
      <p className="text-slate-500">Redirecting to your dashboard...</p>
    </div>
  );
}