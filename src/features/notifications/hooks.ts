"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi, type NotificationQuery } from "./api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (q: NotificationQuery) => ["notifications", "list", q] as const,
  unread: ["notifications", "unread-count"] as const,
};

export function useNotifications(q: NotificationQuery, enabled = true) {
  return useQuery({ queryKey: notificationKeys.list(q), queryFn: () => notificationsApi.list(q), enabled });
}

/** Polls the lightweight count endpoint (the backend documents no push channel for notifications). */
export function useUnreadCount() {
  return useQuery({ queryKey: notificationKeys.unread, queryFn: notificationsApi.unreadCount, refetchInterval: 60_000, refetchIntervalInBackground: false });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: notificationKeys.all });
}

export function useMarkRead() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: notificationsApi.markRead, onSuccess: invalidate });
}
export function useMarkAllRead() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: notificationsApi.markAllRead, onSuccess: invalidate });
}
export function useDeleteNotification() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: notificationsApi.remove, onSuccess: invalidate });
}
