"use client";

import { Download, MoreVertical, Reply } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { downloadUrl } from "@/features/files/schemas";
import { cn } from "@/shared/lib/cn";
import { formatTime } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { FileIcon } from "@/shared/ui/file-icon";
import { useEditMessage } from "../hooks";
import type { ChatMessage } from "../schemas";

/** Highlights `@Name` occurrences that correspond to real mentions of this message. */
function withMentions(text: string, names: string[]): ReactNode {
  if (names.length === 0) return text;
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const parts = text.split(new RegExp(`(@(?:${escaped}))`, "g"));
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} className="text-primary font-medium">
        {p}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

interface Props {
  message: ChatMessage;
  mine: boolean;
  replies: number;
  canModerate: boolean;
  onReply: () => void;
  onDelete: () => void;
}

export function MessageItem({ message: m, mine, replies, canModerate, onReply, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(m.message);
  const edit = useEditMessage(m.project_id);

  async function save() {
    const next = draft.trim();
    if (!next || next === m.message) {
      setEditing(false);
      return;
    }
    try {
      await edit.mutateAsync({ id: m.id, message: next });
      setEditing(false);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <li id={`msg-${m.id}`} className={cn("group flex items-end gap-3", mine && "flex-row-reverse")}>
      <Avatar name={m.sender.name} src={m.sender.avatar_url} size={40} className="mb-1 hidden sm:inline-flex" />
      <div className={cn("flex max-w-[88%] min-w-0 flex-col gap-1 sm:max-w-[75%]", mine && "items-end")}>
        <div className={cn("flex min-w-0 flex-col gap-2 rounded-2xl px-4 py-2", mine ? "bg-primary-soft" : "bg-surface")}>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#222] text-xs">{mine ? "You" : m.sender.name}</span>
            <span className="text-[#828282] text-xs">{formatTime(m.created_at)}</span>
          </div>
          {m.parent ? (
            <a href={`#msg-${m.parent.id}`} className="border-primary/40 bg-black/5 block rounded-lg border-l-2 px-2 py-1 text-xs">
              <span className="text-primary font-medium">{m.parent.sender_name ?? "Message"}</span>
              <span className="text-body line-clamp-2 block">{m.parent.message}</span>
            </a>
          ) : null}
          {editing ? (
            <div className="flex flex-col gap-2">
              <label htmlFor={`edit-${m.id}`} className="sr-only">
                Edit message
              </label>
              <textarea
                id={`edit-${m.id}`}
                autoFocus
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setEditing(false);
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void save();
                  }
                }}
                className="border-outline bg-surface w-full resize-none rounded-lg border px-2 py-1 text-base outline-none focus:ring-1 focus:ring-primary"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={save} loading={edit.isPending}>
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-[#222] text-base break-words whitespace-pre-wrap">{withMentions(m.message, m.mentions.map((x) => x.name))}</p>
          )}
          {m.attachment ? (
            <a href={downloadUrl(m.attachment.id)} download={m.attachment.name} className="bg-canvas hover:bg-black/5 flex items-center gap-2 rounded-xl p-2 text-sm">
              <FileIcon name={m.attachment.name} mime={m.attachment.mime_type} className="size-8" />
              <span className="min-w-0 flex-1 truncate">{m.attachment.name}</span>
              <Download className="size-4 shrink-0" aria-label="Download" />
            </a>
          ) : null}
        </div>
        <div className={cn("text-body flex items-center gap-2 px-1 text-xs", mine && "flex-row-reverse")}>
          {m.is_edited ? <span>edited</span> : null}
          {replies > 0 ? <span>{replies} {replies === 1 ? "reply" : "replies"}</span> : null}
          <button type="button" onClick={onReply} className="hover:text-primary flex items-center gap-1">
            <Reply className="size-3.5" aria-hidden /> Reply
          </button>
          {mine || canModerate ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Message actions" className="hover:bg-black/5 flex size-6 items-center justify-center rounded-full">
                  <MoreVertical className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={mine ? "end" : "start"}>
                {mine ? (
                  <DropdownMenuItem
                    onSelect={() => {
                      setDraft(m.message);
                      setEditing(true);
                    }}
                  >
                    Edit
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem destructive onSelect={onDelete}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
    </li>
  );
}
