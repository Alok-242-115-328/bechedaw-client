export type Role = "buyer" | "seller" | "admin" | "user";
export type DashboardRole = "user" | Role;
export type SellerStatus = "pending" | "approved" | "rejected" | "none";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  sellerStatus: SellerStatus;
  photo?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  bio?: string;
  isBlocked?: boolean;
  roleSelected?: boolean;
  needsRoleSelection?: boolean;
  authProvider?: "local" | "google" | "unknown";
}

export interface Category { _id: string; name: string; slug: string; icon?: string; image?: string; }
export interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  condition: "new" | "like-new" | "good" | "fair" | "used" | string;
  category: Category | string;
  seller: { _id: string; name: string; avatar?: string } | string;
  images: string[];
  location: string;
  status: "pending" | "approved" | "rejected" | "sold" | string;
  views: number;
  createdAt: string;
  negotiable?: boolean;
  averageRating?: number;
  rating?: number;
  reviewCount?: number;
  reviewsCount?: number;
}
export interface Order {
  _id: string;
  listing: Listing | string | any;
  buyer?: User | string;
  seller?: User | string;
  amount: number;
  status: "pending" | "confirmed" | "Delivered" | "cancelled" | string;
  paymentStatus: "unpaid" | "paid" | "failed" | string;
  transactionId?: string;
  shippingAddress?: string;
  createdAt: string;
}
export interface Review { _id: string; listing?: any; reviewer?: any; seller?: any; rating: number; comment: string; createdAt: string; }
