export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
export function formatBDT(n: number) { return `${Number(n || 0).toLocaleString()}`; }
