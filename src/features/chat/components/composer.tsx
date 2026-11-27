"use client";

import { Paperclip, Send, X } from "lucide-react";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { filesApi } from "@/features/files/api";
import { MAX_UPLOAD_BYTES } from "@/features/files/schemas";
import { cn } from "@/shared/lib/cn";
import { Avatar } from "@/shared/ui/avatar";
import { useSendMessage } from "../hooks";
import type { ChatMessage } from "../schemas";

export interface Mentionable {
  id: number;
  name: string;
  avatar_url?: string | null;
}

interface ComposerProps {
  projectId: number;
  mentionables: Mentionable[];
  replyTo: ChatMessage | null;
  onCancelReply: () => void;
  onSent: () => void;
}

export function Composer({ projectId, mentionables, replyTo, onCancelReply, onSent }: ComposerProps) {
  const send = useSendMessage(projectId);
  const [text, setText] = useState("");
  const [mentions, setMentions] = useState<Mentionable[]>([]);
  const [attachment, setAttachment] = useState<{ id: number; name: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [caret, setCaret] = useState(0);
  const [highlight, setHighlight] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  // The "@query" being typed right before the caret, if any.
  const query = useMemo(() => {
    const m = /(?:^|\s)@([\w.-]*)$/.exec(text.slice(0, caret));
    return m ? m[1].toLowerCase() : null;
  }, [text, caret]);
  const suggestions = useMemo(
    () => (query === null ? [] : mentionables.filter((u) => u.name.toLowerCase().includes(query)).slice(0, 6)),
    [query, mentionables],
  );

  function pick(user: Mentionable) {
    const before = text.slice(0, caret).replace(/@[\w.-]*$/, "");
    const after = text.slice(caret);
    const next = `${before}@${user.name} ${after}`;
    setText(next);
    setMentions((m) => (m.some((x) => x.id === user.id) ? m : [...m, user]));
    setHighlight(0);
    requestAnimationFrame(() => {
      const pos = before.length + user.name.length + 2;
      area.current?.focus();
      area.current?.setSelectionRange(pos, pos);
      setCaret(pos);
    });
  }

  async function onPickFile(files: FileList | null) {
    const file = files?.[0];
    if (picker.current) picker.current.value = "";
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("File is larger than the 20 MB limit.");
      return;
    }
    setUploading(true);
    try {
      const uploaded = await filesApi.upload(file, { project_id: projectId });
      setAttachment({ id: uploaded.id, name: uploaded.name });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    const body = text.trim();
    if ((!body && !attachment) || send.isPending || uploading) return;
    try {
      await send.mutateAsync({
        message: body || attachment?.name || "",
        parent_id: replyTo?.id ?? null,
        file_attachment_id: attachment?.id ?? null,
        // Only keep mentions whose "@Name" is still present in the final text.
        mentions: mentions.filter((m) => body.includes(`@${m.name}`)).map((m) => m.id),
      });
      setText("");
      setMentions([]);
      setAttachment(null);
      onCancelReply();
      onSent();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (suggestions.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => (e.key === "ArrowDown" ? (h + 1) % suggestions.length : (h - 1 + suggestions.length) % suggestions.length));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pick(suggestions[highlight] ?? suggestions[0]);
        return;
      }
      if (e.key === "Escape") {
        setText((t) => t); // keep text; closing happens when the caret leaves the "@" token
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  }

  const disabled = (!text.trim() && !attachment) || uploading;

  return (
    <div className="relative">
      {suggestions.length > 0 ? (
        <ul role="listbox" aria-label="Mention a teammate" className="border-line bg-surface absolute right-0 bottom-full left-0 z-10 mb-2 max-h-56 overflow-y-auto rounded-2xl border p-1.5 shadow-lg sm:right-auto sm:w-72">
          {suggestions.map((u, i) => (
            <li key={u.id} role="option" aria-selected={i === highlight}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(u)} className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm", i === highlight && "bg-canvas")}>
                <Avatar name={u.name} src={u.avatar_url} size={24} />
                {u.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {replyTo || attachment ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {replyTo ? (
            <span className="bg-primary-soft text-primary flex max-w-full items-center gap-2 rounded-xl py-1 pr-1 pl-3 text-xs">
              <span className="truncate">Replying to {replyTo.sender.name}: {replyTo.message}</span>
              <button type="button" onClick={onCancelReply} aria-label="Cancel reply" className="hover:bg-primary/10 flex size-6 shrink-0 items-center justify-center rounded-full">
                <X className="size-4" />
              </button>
            </span>
          ) : null}
          {attachment ? (
            <span className="bg-canvas flex max-w-full items-center gap-2 rounded-xl py-1 pr-1 pl-3 text-xs">
              <Paperclip className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{attachment.name}</span>
              <button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment" className="hover:bg-black/5 flex size-6 shrink-0 items-center justify-center rounded-full">
                <X className="size-4" />
              </button>
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="bg-surface flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 sm:min-h-16 sm:px-6 focus-within:ring-1 focus-within:ring-primary">
          <label htmlFor="chat-composer" className="sr-only">
            Write a message
          </label>
          <textarea
            id="chat-composer"
            ref={area}
            rows={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCaret(e.target.selectionStart);
              setHighlight(0);
            }}
            onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
            onKeyDown={onKeyDown}
            placeholder="Write a message"
            className="placeholder:text-[#898989] max-h-32 min-w-0 flex-1 resize-none bg-transparent py-4 text-base outline-none sm:text-xl"
          />
          <input ref={picker} type="file" className="sr-only" tabIndex={-1} aria-label="Attach a file" onChange={(e) => onPickFile(e.target.files)} />
          <button type="button" onClick={() => picker.current?.click()} disabled={uploading} aria-label="Attach a file" className="text-ink hover:bg-canvas flex size-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50">
            <Paperclip className={cn("size-6", uploading && "animate-pulse")} />
          </button>
        </div>
        <button
          type="button"
          onClick={() => void submit()}
          disabled={disabled}
          aria-label="Send message"
          aria-busy={send.isPending || undefined}
          className="bg-primary hover:bg-primary-hover flex w-16 shrink-0 items-center justify-center rounded-2xl text-white transition-colors disabled:opacity-50 sm:w-[84px]"
        >
          <Send className="size-6" />
        </button>
      </div>
    </div>
  );
}
