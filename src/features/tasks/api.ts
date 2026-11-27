import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import type { TaskStatus } from "@/shared/domain/task";
import { kanbanSchema, taskDetailSchema, taskPageSchema, type TaskFormValues } from "./schemas";

export interface TaskQuery {
  page?: number;
  per_page?: number;
  project_id?: number;
  status?: TaskStatus;
  priority?: string;
  assigned_to?: number;
  search?: string;
}

function payload(v: Partial<TaskFormValues>) {
  const { assigned_to, ...rest } = v;
  return { ...cleanParams(rest), ...(assigned_to ? { assigned_to } : {}) };
}

export const tasksApi = {
  list: async (q: TaskQuery) => (await request(taskPageSchema, { method: "GET", url: "/tasks", params: cleanParams({ per_page: 50, ...q }) })).data,
  kanban: async (projectId: number) => (await request(kanbanSchema, { method: "GET", url: `/projects/${projectId}/tasks/kanban` })).data,
  get: async (id: number) => (await request(taskDetailSchema, { method: "GET", url: `/tasks/${id}` })).data,
  create: (v: TaskFormValues) => request(taskDetailSchema, { method: "POST", url: "/tasks", data: payload(v) }),
  update: (id: number, v: Partial<TaskFormValues>) => request(taskDetailSchema, { method: "PUT", url: `/tasks/${id}`, data: payload(v) }),
  setStatus: (id: number, status: TaskStatus) => request(taskDetailSchema, { method: "PATCH", url: `/tasks/${id}/status`, data: { status } }),
  assign: (id: number, assignedTo: number) => request(taskDetailSchema, { method: "PATCH", url: `/tasks/${id}/assign`, data: { assigned_to: assignedTo } }),
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/tasks/${id}` }),
};
