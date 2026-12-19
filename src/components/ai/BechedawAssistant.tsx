"use client";
import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { apiPost } from "@/lib/api";

type Msg = { role: "user" | "assistant"; text: string };

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I'm Bechedaw Assistant. Ask for pre-owned recommendations, categories, or platform help. I only suggest real platform results." },
  ]);

  const send = async () => {
    const message = input.trim();
    if (!message || loading) return;
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setInput("");
    setLoading(true);
    try {
      const res = await apiPost<{ data: { reply: string } }>("/api/ai/chat", { message });
      setMsgs((m) => [...m, { role: "assistant", text: res.data.reply }]);
    } catch (e: any) {
      setMsgs((m) => [...m, { role: "assistant", text: e.message || "Assistant is unavailable. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-[340px] max-w-[calc(100vw-2rem)] card overflow-hidden">
          <div className="flex items-center justify-between bg-brand px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Bechedaw Assistant</p>
              <p className="text-xs text-teal-100">Real listings only</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant"><X className="h-4 w-4" /></button>
          </div>
          <div className="h-80 space-y-3 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-950">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${m.role === "user" ? "ml-auto bg-brand text-white" : "bg-white border text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200"}`}>{m.text}</div>
            ))}
            {loading && <div className="text-xs text-slate-500">Thinking...</div>}
          </div>
          <div className="flex gap-2 border-t p-3 bg-white dark:bg-slate-900 dark:border-slate-800">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} className="input py-2" placeholder="Ask for a phone under 20k..." />
            <button onClick={send} className="btn-primary px-3" aria-label="Send message"><Send className="h-4 w-4" /></button>
          </div>
        </div>
      )}
      <button suppressHydrationWarning onClick={() => setOpen((v) => !v)} className="btn-primary rounded-full h-14 w-14 shadow-lg" aria-label="Open Bechedaw Assistant">
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
