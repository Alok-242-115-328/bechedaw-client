"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { apiGet } from "@/lib/api";
import { AUTH_CHANGE_EVENT, getToken } from "@/lib/auth-client";
import type { DashboardRole, Role, SellerStatus, User } from "@/types";

export const ROLE_LABELS: Record<Role, string> = {
  buyer: "Buyer",
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

type AuthState = { user: User | null; loading: boolean };

let state: AuthState = { user: null, loading: true };
let loaded = false;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getSnapshot() {
  return state;
}

export function normalizeRole(value?: unknown): Role {
  const role = String(value ?? "").trim().toLowerCase();
  if (role === "admin") return "admin";
  if (role === "seller") return "seller";
  return "buyer";
}

function normalizeSellerStatus(value?: unknown): SellerStatus {
  const status = String(value ?? "").trim().toLowerCase();
  if (status === "pending" || status === "approved" || status === "rejected") return status;
  return "none";
}

export function normalizeUser(value?: unknown): User {
  const raw = value && typeof value === "object" ? value as Record<string, any> : {};
  const photo = String(raw.photo || raw.avatar || raw.image || "").trim();
  const roleSelected = typeof raw.roleSelected === "boolean" ? raw.roleSelected : (typeof raw.needsRoleSelection === "boolean" ? !raw.needsRoleSelection : undefined);
  const needsRoleSelection = typeof raw.needsRoleSelection === "boolean" ? raw.needsRoleSelection : (roleSelected === false ? true : undefined);
  return {
    ...raw,
    _id: String(raw._id ?? raw.id ?? ""),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    role: normalizeRole(raw.role),
    sellerStatus: normalizeSellerStatus(raw.sellerStatus),
    photo,
    avatar: photo,
    roleSelected,
    needsRoleSelection,
  } as User;
}

export function roleLabel(role?: Role | DashboardRole | null) {
  return ROLE_LABELS[normalizeRole(role)];
}

export function dashboardHrefFor(value?: User | Role | DashboardRole | null) {
  const role = value && typeof value === "object" ? value.role : value;
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function profileHrefFor(value?: User | Role | DashboardRole | null) {
  const href = dashboardHrefFor(value);
  return href === "/dashboard/admin" ? href : `${href}/profile`;
}

export function isAdmin(user?: User | null) {
  return normalizeRole(user?.role) === "admin";
}

export function isSeller(user?: User | null) {
  return normalizeRole(user?.role) === "seller";
}

export function isBuyer(user?: User | null) {
  return normalizeRole(user?.role) === "buyer";
}

export function canAccessDashboard(user: User | null, dashboard: DashboardRole) {
  if (!user) return false;
  if (dashboard === "admin") return isAdmin(user);
  if (dashboard === "seller") return isSeller(user);
  return isBuyer(user);
}

export function setSessionUser(value?: User | Partial<User> | null) {
  if (!value) {
    loaded = true;
    emit({ user: null, loading: false });
    return;
  }
  const base = state.user ?? ({} as User);
  loaded = true;
  emit({ user: normalizeUser({ ...base, ...value }), loading: false });
}

export function refreshSessionUser() {
  if (inFlight) return inFlight;
  const task = (async () => {
    emit({ ...state, loading: true });
    try {
      const response = await apiGet<{ data?: User; user?: User } & Record<string, any>>("/api/users/me");
      setSessionUser((response.data || response.user || response) as User);
    } catch {
      setSessionUser(null);
    } finally {
      emit({ ...state, loading: false });
    }
  })();
  inFlight = task;
  void task.finally(() => {
    if (inFlight === task) inFlight = null;
  });
  return task;
}

export function useSessionUser() {
  const auth = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!loaded && !inFlight) void refreshSessionUser();
  }, []);

  useEffect(() => {
    const onAuthChange = () => {
      if (getToken()) void refreshSessionUser();
      else setSessionUser(null);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "bechedaw_token") onAuthChange();
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const updateUser = useCallback((patch: Partial<User>) => setSessionUser(patch), []);

  return {
    user: auth.user,
    loading: auth.loading,
    setUser: setSessionUser,
    updateUser,
    refresh: refreshSessionUser,
  };
}
