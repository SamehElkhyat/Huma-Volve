"use client";

import { Send, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card, CardTitle } from "@/shared/ui/card";

/** Dashboard "Ask AI" widget: hands the question to the Ask AI screen, which calls `/ai/ask`. */
export function AskAiCard() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = q.trim();
    router.push(text ? `/ask-ai?q=${encodeURIComponent(text)}` : "/ask-ai");
  }

  return (
    <Card className="relative flex min-h-[414px] flex-col justify-between overflow-hidden xl:h-[414px]">
      <CardTitle>Ask AI</CardTitle>
      <div className="flex flex-col items-center gap-4">
        <span className="bg-primary-soft text-primary flex size-16 items-center justify-center rounded-2xl" aria-hidden>
          <Sparkles className="size-8" />
        </span>
        <p className="font-rubik text-ink text-center text-base">ask me anything about...</p>
      </div>
      <form onSubmit={submit} className="bg-canvas relative z-10 flex h-[136px] flex-col items-end justify-between gap-3 rounded-2xl p-4 focus-within:ring-1 focus-within:ring-primary">
        <label htmlFor="dash-ask-ai" className="sr-only">
          Ask AI
        </label>
        <textarea
          id="dash-ask-ai"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows={2}
          placeholder="ask me anything about..."
          className="font-rubik text-ink placeholder:text-ink/60 w-full flex-1 resize-none bg-transparent text-xs outline-none"
        />
        <button type="submit" aria-label="Send question" className="text-ink hover:bg-surface flex size-9 items-center justify-center rounded-full">
          <Send className="size-5" />
        </button>
      </form>
      <span aria-hidden className="pointer-events-none absolute top-[-24px] left-[60px] h-[117px] w-[258px] bg-[rgb(0_90_251/0.12)] blur-[100px]" />
      <span aria-hidden className="pointer-events-none absolute top-[-1px] left-[-7px] h-[117px] w-[258px] bg-[rgb(4_181_174/0.12)] blur-[100px]" />
    </Card>
  );
}
