import { redirect } from "next/navigation";
export default async function BrowseRedirect({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  Object.entries(sp).forEach(([k, v]) => { if (typeof v === "string") q.set(k, v); else if (Array.isArray(v) && v[0]) q.set(k, v[0]); });
  const qs = q.toString();
  redirect(`/listings${qs ? `?${qs}` : ""}`);
}
