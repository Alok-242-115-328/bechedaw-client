import { createElement } from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatBDT(amount: unknown) {
  const value = Number(amount ?? 0);
  const formatted = Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : "0";
  return createElement(
    "span",
    { className: "whitespace-nowrap" },
    formatted,
    " ",
    createElement("span", { className: "font-semibold text-emerald-600 dark:text-emerald-400" }, "BDT"),
  );
}
