"use client";

import { Check, Copy, Repeat2, Send, Sparkles, Volume2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { useProjects } from "@/features/projects/hooks";
import { cn } from "@/shared/lib/cn";
import { formatTime } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Select } from "@/shared/ui/select";
import { useAsk } from "../hooks";
import { PROMPT_SUGGESTIONS } from "../schemas";
import { Markdown } from "./markdown";

interface Msg {
  id: number;
  role: "user" | "ai" | "error";
  text: string;
  at: string;
  /** For AI answers: the question that produced it (used by "regenerate"). */
  question?: string;
  actions?: string[];
  model?: string | null;
}

function AiAvatar() {
  return (
    <span className="bg-[#EEF2FF] text-primary flex size-10 shrink-0 items-center justify-center rounded-full text-base font-extrabold" aria-hidden>
      CB
    </span>
  );
}

export function AskAiView() {
  const session = useSession();
  const sp = useSearchParams();
  const ask = useAsk();
  const projects = useProjects({ per_page: 100 });
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [projectId, setProjectId] = useState<number | undefined>(undefined);
  const [copied, setCopied] = useState<number | null>(null);
  const idRef = useRef(0);
  const bottom = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);
  const user = session.data;

  function send(question: string) {
    const q = question.trim();
    if (!q || ask.isPending) return;
    setMessages((m) => [...m, { id: ++idRef.current, role: "user", text: q, at: new Date().toISOString() }]);
    ask.mutate(
      { query: q, projectId },
      {
        onSuccess: (a) => setMessages((m) => [...m, { id: ++idRef.current, role: "ai", text: a.answer, at: new Date().toISOString(), question: q, actions: a.suggested_actions, model: a.model }]),
        onError: (e) => setMessages((m) => [...m, { id: ++idRef.current, role: "error", text: errorMessage(e, "The assistant could not answer right now."), at: new Date().toISOString(), question: q }]),
      },
    );
  }

  // Hand-off from the dashboard widget: /ask-ai?q=...
  const initial = sp.get("q");
  useEffect(() => {
    if (initial && !autoSent.current) {
      autoSent.current = true;
      send(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for the initial question
  }, [initial]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, ask.isPending]);

  function submit(e: FormEvent) {
    e.preventDefault();
    send(text);
    setText("");
  }

  async function copy(m: Msg) {
    try {
      await navigator.clipboard.writeText(m.text);
      setCopied(m.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Could not copy to the clipboard.");
    }
  }
  function speak(m: Msg) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return void toast.error("Speech is not supported in this browser.");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(m.text.replace(/[#*`_>-]/g, "")));
  }

  const empty = messages.length === 0 && !ask.isPending;

  return (
    <div className="relative mx-auto flex min-h-[calc(100dvh-8rem)] max-w-[1312px] flex-col">
      <span aria-hidden className="pointer-events-none absolute top-16 left-1/2 h-[117px] w-[258px] -translate-x-1/2 bg-[rgb(0_90_251/0.08)] blur-[100px]" />
      <span aria-hidden className="pointer-events-none absolute top-24 left-1/2 h-[117px] w-[258px] -translate-x-[70%] bg-[rgb(104_55_164/0.08)] blur-[100px]" />

      <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-ink text-2xl leading-[1.5] font-semibold sm:text-[31px]">Collabspace AI</h1>
        <Select aria-label="Scope" value={projectId ?? ""} onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : undefined)} wrapperClassName="max-w-full">
          <option value="">Whole workspace</option>
          {projects.data?.items.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="relative z-10 flex-1">
        {empty ? (
          <div className="flex flex-col items-center gap-7 pt-10 text-center sm:pt-20">
            <span className="bg-line border-primary text-primary flex size-[76px] items-center justify-center rounded-2xl border-[2.5px]" aria-hidden>
              <Sparkles className="size-8" />
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-ink text-2xl font-semibold sm:text-[31px]">Hi There 👋</p>
              <p className="text-ink text-xl font-medium">Start chatting with Collabspace</p>
            </div>
            <ul className="flex max-w-3xl flex-wrap justify-center gap-3">
              {PROMPT_SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => send(s)} className="border-[#E2E8F0] hover:border-primary hover:text-primary rounded-2xl border bg-white px-4 py-3 text-left text-sm transition-colors">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol aria-live="polite" className="flex flex-col gap-4 px-0 pb-16 sm:px-8 lg:px-24">
            {messages.map((m) =>
              m.role === "user" ? (
                <li key={m.id} className="flex items-end justify-end gap-2">
                  <div className="bg-primary max-w-[85%] rounded-2xl px-4 py-3 text-white sm:max-w-[70%]">
                    <p className="text-sm font-medium break-words whitespace-pre-wrap">{m.text}</p>
                    <p className="mt-1 text-right text-xs text-[#A5B4FC]">{formatTime(m.at)}</p>
                  </div>
                  <Avatar name={user?.name} src={user?.avatar_url} size={40} />
                </li>
              ) : (
                <li key={m.id} className="flex flex-col gap-2">
                  <div className="flex items-end gap-2">
                    <AiAvatar />
                    <div className={cn("max-w-[92%] rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-[#1E293B] sm:max-w-[80%]", m.role === "error" ? "border-danger/40 text-danger" : "border-[#E2E8F0]")} role={m.role === "error" ? "alert" : undefined}>
                      {m.role === "ai" ? <Markdown source={m.text} /> : <p>{m.text}</p>}
                      <p className="mt-2 text-right text-xs text-[#475569]">
                        {formatTime(m.at)}
                        {m.model ? ` · ${m.model}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pl-12 text-[#475569]">
                    {m.role === "ai" ? (
                      <>
                        <button type="button" onClick={() => speak(m)} aria-label="Read aloud" className="hover:text-ink">
                          <Volume2 className="size-5" />
                        </button>
                        <button type="button" onClick={() => copy(m)} aria-label="Copy answer" className="hover:text-ink">
                          {copied === m.id ? <Check className="text-success size-5" /> : <Copy className="size-5" />}
                        </button>
                      </>
                    ) : null}
                    {m.question ? (
                      <button type="button" onClick={() => send(m.question!)} disabled={ask.isPending} aria-label={m.role === "error" ? "Try again" : "Regenerate answer"} className="hover:text-ink flex items-center gap-1 disabled:opacity-50">
                        <Repeat2 className="size-5" />
                        {m.role === "error" ? <span className="text-xs">Try again</span> : null}
                      </button>
                    ) : null}
                  </div>
                  {m.actions && m.actions.length > 0 ? (
                    <ul className="flex flex-wrap gap-2 pl-12" aria-label="Suggested next steps">
                      {m.actions.map((a) => (
                        <li key={a} className="bg-primary-soft text-primary rounded-full px-3 py-1 text-xs">
                          {a}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ),
            )}
            {ask.isPending ? (
              <li className="flex items-end gap-2" aria-label="The assistant is typing">
                <AiAvatar />
                <div className="bg-primary flex items-center gap-1 rounded-2xl p-4">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 animate-bounce rounded-full bg-white" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </li>
            ) : null}
            <div ref={bottom} />
          </ol>
        )}
      </div>

      <form onSubmit={submit} className="sticky bottom-4 z-10 mt-4 flex flex-col gap-3 rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-[0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03)] sm:rounded-3xl focus-within:ring-1 focus-within:ring-primary">
        <label htmlFor="ask-ai-input" className="sr-only">
          Message to the AI assistant
        </label>
        <textarea
          id="ask-ai-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows={2}
          placeholder="Message to ChatBot..."
          className="max-h-40 w-full resize-none bg-transparent text-base font-medium outline-none placeholder:text-[#475569]"
        />
        <div className="flex items-center justify-end gap-4">
          {projectId ? <span className="text-body mr-auto truncate text-xs">Scoped to {projects.data?.items.find((p) => p.id === projectId)?.name}</span> : null}
          <button type="submit" disabled={!text.trim() || ask.isPending} className="bg-primary hover:bg-primary-hover flex items-center gap-2 rounded-full py-3 pr-3 pl-5 text-sm font-medium text-white transition-colors disabled:opacity-50">
            Submit <Send className="size-6" />
          </button>
        </div>
      </form>
    </div>
  );
}
