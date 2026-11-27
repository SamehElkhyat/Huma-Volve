"use client";

import { ArrowLeft } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { useProject, useProjectTeams } from "@/features/projects/hooks";
import { formatLongDate } from "@/shared/lib/format";
import { AvatarStack } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useDeleteMessage, useMarkRead, useMessages } from "../hooks";
import type { ChatMessage } from "../schemas";
import { Composer, type Mentionable } from "./composer";
import { MessageItem } from "./message-item";

export function Conversation({ projectId, projectName, onBack }: { projectId: number; projectName: string; onBack: () => void }) {
  const session = useSession();
  const me = session.data;
  const messages = useMessages(projectId);
  const detail = useProject(projectId);
  const teams = useProjectTeams(projectId);
  const markRead = useMarkRead(projectId);
  const remove = useDeleteMessage(projectId);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [deleting, setDeleting] = useState<ChatMessage | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  // Newest page first from the API; display oldest → newest.
  const list = useMemo(() => (messages.data ? messages.data.pages.flatMap((p) => p.items).slice().reverse() : []), [messages.data]);
  const lastId = list.at(-1)?.id;

  const replyCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const m of list) if (m.parent) counts.set(m.parent.id, (counts.get(m.parent.id) ?? 0) + 1);
    return counts;
  }, [list]);

  const mentionables = useMemo<Mentionable[]>(() => {
    const byId = new Map<number, Mentionable>();
    for (const m of detail.data?.direct_members ?? []) byId.set(m.id, { id: m.id, name: m.name, avatar_url: m.avatar_url });
    for (const t of teams.data ?? []) for (const m of t.members) byId.set(m.id, { id: m.id, name: m.name, avatar_url: m.avatar_url });
    byId.delete(me?.id ?? -1);
    return [...byId.values()];
  }, [detail.data, teams.data, me?.id]);

  // Keep the view pinned to the newest message unless the user scrolled up to read history.
  useEffect(() => {
    const el = scroller.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [lastId]);

  // Mark the channel read once unread messages are on screen.
  const hasUnread = list.some((m) => !m.is_read_by_me && m.sender.id !== me?.id);
  const markRef = useRef(markRead.mutate);
  useEffect(() => {
    markRef.current = markRead.mutate;
  });
  useEffect(() => {
    if (hasUnread && document.visibilityState === "visible") markRef.current();
  }, [hasUnread, lastId]);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <section aria-label={`${projectName} chat`} className="flex h-[calc(100dvh-9rem)] min-h-[480px] min-w-0 flex-col gap-4 xl:h-[888px]">
      <header className="bg-surface flex items-center gap-3 rounded-2xl p-4">
        <button type="button" onClick={onBack} aria-label="Back to chats" className="hover:bg-canvas flex size-9 shrink-0 items-center justify-center rounded-full lg:hidden">
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-[#222] truncate text-xl font-medium">{projectName}</h2>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-body text-xs">Public Channel</span>
            {mentionables.length > 0 ? <AvatarStack users={mentionables} max={6} size={16} /> : null}
          </div>
        </div>
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto pr-1"
      >
        {messages.isPending ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className={i % 2 ? "ml-auto h-16 w-2/3" : "h-16 w-2/3"} />
            ))}
          </div>
        ) : messages.isError ? (
          <ErrorState error={messages.error} onRetry={() => messages.refetch()} title="Couldn't load messages" />
        ) : list.length === 0 ? (
          <EmptyState title="No messages yet" description="Be the first to say something in this channel." />
        ) : (
          <>
            {messages.hasNextPage ? (
              <div className="flex justify-center pb-4">
                <Button variant="outline" size="sm" onClick={() => messages.fetchNextPage()} loading={messages.isFetchingNextPage}>
                  Load older messages
                </Button>
              </div>
            ) : null}
            <ul className="flex flex-col gap-4">
              {list.map((m, i) => (
                <Fragment key={m.id}>
                  {i === 0 || list[i - 1].created_at.slice(0, 10) !== m.created_at.slice(0, 10) ? (
                    <li role="separator" className="text-body my-1 text-center text-xs">
                      {formatLongDate(m.created_at)}
                    </li>
                  ) : null}
                  <MessageItem message={m} mine={m.sender.id === me?.id} replies={replyCounts.get(m.id) ?? 0} canModerate={can(me?.roles, "projects.manage")} onReply={() => setReplyTo(m)} onDelete={() => setDeleting(m)} />
                </Fragment>
              ))}
            </ul>
          </>
        )}
      </div>

      <Composer
        key={projectId}
        projectId={projectId}
        mentionables={mentionables}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        onSent={() => {
          stickToBottom.current = true;
        }}
      />
      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} title="Delete message?" description="This message will be removed for everyone in the channel." loading={remove.isPending} onConfirm={confirmDelete} />
    </section>
  );
}
