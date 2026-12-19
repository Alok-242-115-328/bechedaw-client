import { createAuthClient } from "better-auth/react";
import { API_URL } from "./config";

export const TOKEN_KEY = "bechedaw_token";
export const AUTH_CHANGE_EVENT = "bechedaw:auth-change";

function notifyAuthChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : API_URL,
  fetchOptions: {
    credentials: "include",
    onSuccess: (ctx) => {
      const auth = ctx.response.headers.get("set-auth-token") || ctx.response.headers.get("Set-Auth-Token");
      if (auth && typeof window !== "undefined") localStorage.setItem(TOKEN_KEY, auth);
    },
  },
});

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  if (typeof window !== "undefined") localStorage.setItem(TOKEN_KEY, token);
  notifyAuthChange();
}
export function clearToken() {
  if (typeof window !== "undefined") localStorage.removeItem(TOKEN_KEY);
  notifyAuthChange();
}
