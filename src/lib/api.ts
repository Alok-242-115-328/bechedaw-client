import { API_URL } from "./config";
import { TOKEN_KEY } from "./auth-client";
import type { User } from "@/types";

type Opts = RequestInit & { auth?: boolean };

export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  const headers = new Headers(opts.headers || {});
  if (!headers.has("Content-Type") && !(opts.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const base = path.startsWith("/api/auth") ? "" : API_URL;
  const res = await fetch(`${base}${path}`, {
    ...opts,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || (res.status === 401 ? "Unauthorized" : "Request failed");
    throw new Error(msg);
  }
  return data as T;
}

export const apiGet = <T>(path: string) => api<T>(path, { method: "GET" });
export const apiPost = <T>(path: string, body?: unknown) => api<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
export const apiPatch = <T>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
export const apiPut = <T>(path: string, body?: unknown) => api<T>(path, { method: "PUT", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
export const apiDelete = <T>(path: string) => api<T>(path, { method: "DELETE" });

export function imageFileToDataUrl(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Invalid image file"));
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width || 1, image.height || 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round((image.width || 1) * scale));
        canvas.height = Math.max(1, Math.round((image.height || 1) * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Image editing is not supported"));
          return;
        }
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      image.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export async function updateProfilePhoto(file: File): Promise<{ photo: string; user?: User }> {
  const photo = await imageFileToDataUrl(file);
  const attempts: Array<() => Promise<unknown>> = [
    () => apiPatch("/api/users/me", { photo, avatar: photo }),
    () => {
      const form = new FormData();
      form.append("photo", file, file.name);
      return apiPatch("/api/users/me", form);
    },
    () => {
      const form = new FormData();
      form.append("avatar", file, file.name);
      return apiPatch("/api/users/me", form);
    },
    () => {
      const form = new FormData();
      form.append("photo", file, file.name);
      return apiPatch("/api/users/me/photo", form);
    },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    try {
      const response = await attempt();
      const result = (response as any)?.data ?? (response as any)?.user ?? response;
      const saved = String(result?.photo || result?.avatar || photo);
      return { photo: saved, user: result as User };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Could not update profile photo");
}
