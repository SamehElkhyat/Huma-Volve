"use client";

import { Bell, CheckCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { cn } from "@/shared/lib/cn";
import { formatRelative } from "@/shared/lib/format";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useDeleteNotification, useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from "../hooks";
import type { AppNotification } from "../schemas";

function targetFor(n: AppNotification): string | null {
  const projectId = n.data?.project_id;
  if (typeof projectId !== "number") return null;
  return n.data?.message_id ? `/chats?project=${projectId}` : `/projects/${projectId}`;
}

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const count = useUnreadCount();
  const list = useNotifications({ per_page: 15, status: unreadOnly ? "unread" : undefined }, open);
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const remove = useDeleteNotification();
  const unread = count.data ?? 0;

  const run = (p: Promise<unknown>) => p.catch((e: unknown) => toast.error(errorMessage(e)));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="text-ink hover:bg-canvas relative flex size-10 items-center justify-center rounded-full">
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="bg-danger absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-medium text-white">{unread > 99 ? "99+" : unread}</span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="overflow-hidden">
        <div className="border-line flex items-center justify-between gap-2 border-b px-4 py-3">
          <h2 className="text-heading font-semibold">Notifications</h2>
          <button
            type="button"
            onClick={() => run(markAll.mutateAsync())}
            disabled={unread === 0 || markAll.isPending}
            className="text-primary flex items-center gap-1 text-xs font-medium disabled:opacity-40"
          >
            <CheckCheck className="size-4" /> Mark all read
          </button>
        </div>
        <div className="border-line flex gap-1 border-b px-3 py-2 text-xs" role="tablist" aria-label="Filter notifications">
          {([["All", false], ["Unread", true]] as const).map(([label, value]) => (
            <button
              key={label}
              role="tab"
              aria-selected={unreadOnly === value}
              onClick={() => setUnreadOnly(value)}
              className={cn("rounded-full px-3 py-1", unreadOnly === value ? "bg-primary text-white" : "text-body hover:bg-canvas")}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="max-h-[min(24rem,60dvh)] overflow-y-auto">
          {list.isPending ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : list.isError ? (
            <ErrorState error={list.error} onRetry={() => list.refetch()} />
          ) : list.data.items.length === 0 ? (
            <EmptyState title={unreadOnly ? "No unread notifications" : "You're all caught up"} />
          ) : (
            <ul>
              {list.data.items.map((n) => {
                const href = targetFor(n);
                const body = (
                  <>
                    <p className="text-ink text-sm font-medium">{n.title}</p>
                    <p className="text-body line-clamp-2 text-xs">{n.message}</p>
                    <p className="text-body/80 mt-1 text-[11px]">{formatRelative(n.created_at)}</p>
                  </>
                );
                return (
                  <li key={n.id} className={cn("border-line group flex items-start gap-2 border-b px-4 py-3 last:border-b-0", !n.is_read && "bg-primary-soft/50")}>
                    {!n.is_read ? <span className="bg-primary mt-1.5 size-2 shrink-0 rounded-full" aria-label="Unread" /> : <span className="size-2 shrink-0" />}
                    {href ? (
                      <Link href={href} onClick={() => { if (!n.is_read) void run(markRead.mutateAsync(n.id)); setOpen(false); }} className="min-w-0 flex-1">
                        {body}
                      </Link>
                    ) : (
                      <button type="button" onClick={() => { if (!n.is_read) void run(markRead.mutateAsync(n.id)); }} className="min-w-0 flex-1 text-left">
                        {body}
                      </button>
                    )}
                    <button type="button" aria-label="Delete notification" onClick={() => run(remove.mutateAsync(n.id))} className="text-body hover:text-danger shrink-0 rounded p-1 opacity-60 hover:opacity-100 focus-visible:opacity-100">
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
