"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Send, Sparkles, X } from "lucide-react";
import { apiPost } from "@/lib/api";

type Msg = { role: "user" | "assistant"; text: string };

const AUTO_QUESTIONS = [
  "Under 5k BDT",
  "Is this product good?",
  "Sylhet listings",
  "How to buy?",
];

function renderMessageContent(text: string, isUser: boolean) {
  const parts = text.split(/(\/listings\/[a-zA-Z0-9_-]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("/listings/")) {
      return (
        <Link
          key={`${part}-${idx}`}
          href={part}
          className={`mt-1.5 inline-flex max-w-full items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
            isUser
              ? "border-white/30 bg-white/15 text-white hover:bg-white/25"
              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-200"
          }`}
        >
          <span className="truncate">View listing</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      );
    }
    return (
      <span key={idx} className="break-words [overflow-wrap:anywhere]">
        {part}
      </span>
    );
  });
}

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant. Ask for pre-owned recommendations, categories, or platform help. I only suggest real platform results.",
    },
  ]);

  const sendMessage = async (rawMessage?: string) => {
    const message = (rawMessage ?? input).trim();
    if (!message || loading) return;
    setMsgs((m) => [...m, { role: "user", text: message }]);
    if (rawMessage === undefined) setInput("");
    setLoading(true);
    try {
      const res = await apiPost<{ data: { reply: string } }>("/api/ai/chat", { message });
      setMsgs((m) => [...m, { role: "assistant", text: res.data.reply }]);
    } catch (e: any) {
      setMsgs((m) => [
        ...m,
        { role: "assistant", text: e.message || "Assistant is unavailable. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="relative mb-3 w-[350px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-emerald-500/30 bg-white shadow-2xl shadow-emerald-950/25 dark:border-emerald-400/25 dark:bg-slate-950">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400/20 via-teal-300/20 to-cyan-400/20 blur-3xl"
          />

          <div className="relative flex items-center justify-between bg-gradient-to-r from-emerald-700 via-teal-700 to-brand px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                <Sparkles className="h-4 w-4 text-emerald-200" />
              </span>
              <div>
                <p className="font-semibold leading-tight">Bechedaw Assistant</p>
                <p className="text-xs text-teal-100">Real listings only · BDT</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative flex flex-wrap gap-1.5 border-b border-slate-200/80 bg-slate-50/90 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/80">
            {AUTO_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(q)}
                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-800 transition hover:border-emerald-500/60 hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-200"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="relative h-80 space-y-3 overflow-y-auto overflow-x-hidden bg-slate-50/90 p-3 dark:bg-slate-950/90">
            {msgs.map((m, i) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={i}
                  className={`min-w-0 max-w-[88%] overflow-hidden rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] ${
                    isUser
                      ? "ml-auto bg-brand text-white shadow-sm"
                      : "border border-slate-200/90 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  {renderMessageContent(m.text, isUser)}
                </div>
              );
            })}
            {loading && (
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          <div className="relative flex gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="input min-w-0 flex-1 py-2"
              placeholder="Ask for a phone under 20k..."
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={loading}
              className="btn-primary shrink-0 px-3 disabled:opacity-60"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="relative inline-flex">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-400/50 via-teal-300/40 to-cyan-400/50 opacity-75 blur-md animate-pulse"
        />
        <button
          suppressHydrationWarning
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="btn-primary relative h-14 w-14 rounded-full border border-emerald-200/40 shadow-xl transition hover:scale-105"
          aria-label="Open Bechedaw Assistant"
        >
          <Sparkles className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}