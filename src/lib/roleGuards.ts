"use client";
import type { MouseEvent } from "react";
import toast from "react-hot-toast";
import { isAdmin, isSeller, useSessionUser } from "@/hooks/useSessionUser";

export function useRoleGuards() {
  const { user } = useSessionUser();
  const sellerBlocked = isAdmin(user) || isSeller(user);
  const adminBlocked = isAdmin(user);
  const sellerMessage = isSeller(user) ? "You are the seller" : "Sorry Admin";

  const guardSellerAction = (event?: MouseEvent) => {
    if (!sellerBlocked) return false;
    event?.preventDefault();
    toast.error(sellerMessage);
    return true;
  };

  const guardBuyNow = (event?: MouseEvent) => {
    if (!adminBlocked) return false;
    event?.preventDefault();
    toast.error("Sorry Admin");
    return true;
  };

  const guardWishlist = (event?: MouseEvent) => {
    if (!adminBlocked) return false;
    event?.preventDefault();
    toast("Thank you Admin");
    return true;
  };

  return { user, sellerBlocked, adminBlocked, guardSellerAction, guardBuyNow, guardWishlist };
}
