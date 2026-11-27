import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { notificationPageSchema, unreadCountSchema } from "./schemas";

export interface NotificationQuery {
  page?: number;
  per_page?: number;
  status?: "unread";
}

export const notificationsApi = {
  list: (q: NotificationQuery = {}) =>
    request(notificationPageSchema, { method: "GET", url: "/notifications", params: cleanParams({ per_page: 15, ...q }) }),
  unreadCount: async () => (await request(unreadCountSchema, { method: "GET", url: "/notifications/unread-count" })).data.unread_count,
  markRead: (id: string) => request(messageResponseSchema, { method: "PATCH", url: `/notifications/${id}/read` }),
  markAllRead: () => request(messageResponseSchema, { method: "POST", url: "/notifications/mark-all-read" }),
  remove: (id: string) => request(messageResponseSchema, { method: "DELETE", url: `/notifications/${id}` }),
};
