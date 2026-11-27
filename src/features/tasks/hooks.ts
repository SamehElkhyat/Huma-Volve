"use client";

import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { TASK_STATUSES, type TaskStatus } from "@/shared/domain/task";
import { tasksApi, type TaskQuery } from "./api";
import type { Column, Task, TaskFormValues } from "./schemas";

export const taskKeys = {
  all: ["tasks"] as const,
  list: (q: TaskQuery) => ["tasks", "list", q] as const,
  kanban: (projectId: number) => ["tasks", "kanban", projectId] as const,
};


export interface BoardFilters {
  projectId?: number;
  search?: string;
  /** Only tasks assigned to this user id. */
  assignedTo?: number;
  /** Per-column page size for the workspace-wide board. */
  limit: number;
}

export interface Board {
  columns: Column[];
  isPending: boolean;
  isFetching: boolean;
  error: unknown;
  refetch: () => void;
}

/**
 * One board abstraction over two sources: the per-project kanban endpoint, or four per-status
 * `/tasks` queries for the workspace-wide view (so each column keeps its true total).
 */
export function useBoard({ projectId, search, assignedTo, limit }: BoardFilters): Board {
  const kanban = useQuery({
    queryKey: taskKeys.kanban(projectId ?? 0),
    queryFn: () => tasksApi.kanban(projectId as number),
    enabled: projectId !== undefined,
  });
  const byStatus = useQueries({
    queries: TASK_STATUSES.map((status) => {
      const q: TaskQuery = { status, per_page: limit, search: search || undefined, assigned_to: assignedTo };
      return { queryKey: taskKeys.list(q), queryFn: () => tasksApi.list(q), enabled: projectId === undefined, placeholderData: keepPreviousData };
    }),
  });

  if (projectId !== undefined) {
    const needle = search?.trim().toLowerCase();
    const keep = (t: Task) => (!assignedTo || t.assigned_to === assignedTo) && (!needle || t.name.toLowerCase().includes(needle) || !!t.description?.toLowerCase().includes(needle));
    const columns: Column[] = TASK_STATUSES.map((status) => {
      const col = kanban.data && Object.values(kanban.data.columns).find((c) => c.name.toLowerCase().replace(/[\s_]/g, "") === status.toLowerCase().replace(/[\s_]/g, ""));
      const tasks = (col?.tasks ?? []).filter(keep);
      return { status, tasks, total: tasks.length };
    });
    return { columns, isPending: kanban.isPending, isFetching: kanban.isFetching, error: kanban.error, refetch: () => void kanban.refetch() };
  }

  const columns: Column[] = TASK_STATUSES.map((status, i) => ({ status, tasks: byStatus[i].data?.items ?? [], total: byStatus[i].data?.meta.total ?? 0 }));
  return {
    columns,
    isPending: byStatus.some((q) => q.isPending),
    isFetching: byStatus.some((q) => q.isFetching),
    error: byStatus.find((q) => q.error)?.error ?? null,
    refetch: () => byStatus.forEach((q) => void q.refetch()),
  };
}

function useInvalidate() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: taskKeys.all }),
      qc.invalidateQueries({ queryKey: ["projects"] }),
      qc.invalidateQueries({ queryKey: ["dashboard"] }),
      qc.invalidateQueries({ queryKey: ["profile"] }),
    ]);
}

export function useCreateTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: TaskFormValues) => tasksApi.create(v), onSuccess: invalidate });
}
export function useUpdateTask(id: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (v: { values: Partial<TaskFormValues>; previousAssignee: number | null | undefined }) => {
      const { assigned_to, ...rest } = v.values;
      const res = await tasksApi.update(id, rest);
      // Reassignment goes through its dedicated endpoint so the new assignee is notified.
      if (assigned_to && assigned_to !== v.previousAssignee) await tasksApi.assign(id, assigned_to);
      return res;
    },
    onSuccess: invalidate,
  });
}
export function useMoveTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: { id: number; status: TaskStatus }) => tasksApi.setStatus(v.id, v.status), onSettled: invalidate });
}
export function useDeleteTask() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => tasksApi.remove(id), onSuccess: invalidate });
}
