"use client";

import { useInfiniteQuery, useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { chatApi } from "./api";
import type { SendPayload } from "./schemas";

export const chatKeys = {
  messages: (projectId: number) => ["chat", "messages", projectId] as const,
  unread: (projectId: number) => ["chat", "unread", projectId] as const,
};

/** The backend broadcasts via Reverb but documents no client credentials, so the open channel polls. */
const POLL_MS = 8_000;

export function useMessages(projectId: number) {
  return useInfiniteQuery({
    queryKey: chatKeys.messages(projectId),
    queryFn: ({ pageParam }) => chatApi.list(projectId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.currentPage < last.meta.lastPage ? last.meta.currentPage + 1 : undefined),
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
  });
}

export function useUnreadCounts(projectIds: number[]) {
  const results = useQueries({
    queries: projectIds.map((id) => ({ queryKey: chatKeys.unread(id), queryFn: () => chatApi.unread(id), refetchInterval: 60_000, staleTime: 30_000 })),
  });
  return Object.fromEntries(projectIds.map((id, i) => [id, results[i].data ?? 0])) as Record<number, number>;
}

function useRefresh(projectId: number) {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: chatKeys.messages(projectId) }), qc.invalidateQueries({ queryKey: chatKeys.unread(projectId) })]);
}

export function useSendMessage(projectId: number) {
  const refresh = useRefresh(projectId);
  return useMutation({ mutationFn: (v: SendPayload) => chatApi.send(projectId, v), onSuccess: refresh });
}
export function useEditMessage(projectId: number) {
  const refresh = useRefresh(projectId);
  return useMutation({ mutationFn: (v: { id: number; message: string }) => chatApi.edit(v.id, v.message), onSuccess: refresh });
}
export function useDeleteMessage(projectId: number) {
  const refresh = useRefresh(projectId);
  return useMutation({ mutationFn: (id: number) => chatApi.remove(id), onSuccess: refresh });
}
export function useMarkRead(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => chatApi.markRead(projectId),
    onSuccess: () => {
      qc.setQueryData(chatKeys.unread(projectId), 0);
      return qc.invalidateQueries({ queryKey: chatKeys.messages(projectId) });
    },
  });
}
