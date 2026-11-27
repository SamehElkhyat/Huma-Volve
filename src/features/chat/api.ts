import { request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { messageDetailSchema, messagePageSchema, unreadSchema, type SendPayload } from "./schemas";

export const PAGE_SIZE = 20;

export const chatApi = {
  list: async (projectId: number, page: number) =>
    (await request(messagePageSchema, { method: "GET", url: `/projects/${projectId}/messages`, params: { per_page: PAGE_SIZE, page } })).data,
  send: async (projectId: number, v: SendPayload) => (await request(messageDetailSchema, { method: "POST", url: `/projects/${projectId}/messages`, data: v })).data,
  edit: async (id: number, message: string) => (await request(messageDetailSchema, { method: "PATCH", url: `/messages/${id}`, data: { message } })).data,
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/messages/${id}` }),
  markRead: (projectId: number) => request(messageResponseSchema, { method: "POST", url: `/projects/${projectId}/messages/mark-read` }),
  unread: async (projectId: number) => (await request(unreadSchema, { method: "GET", url: `/projects/${projectId}/messages/unread-count` })).data.unread_count,
};
