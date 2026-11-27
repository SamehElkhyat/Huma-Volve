import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { userDetailSchema, userPageSchema, type UserFormValues } from "./schemas";

export interface UserQuery {
  page?: number;
  per_page?: number;
  search?: string;
}

function payload(v: Partial<UserFormValues>) {
  return cleanParams({ ...v, password: v.password || undefined });
}

export const usersApi = {
  list: (q: UserQuery = {}) => request(userPageSchema, { method: "GET", url: "/users", params: cleanParams({ per_page: 15, ...q }) }),
  get: async (id: number) => (await request(userDetailSchema, { method: "GET", url: `/users/${id}` })).data,
  create: (v: UserFormValues) => request(userDetailSchema, { method: "POST", url: "/users", data: payload(v) }),
  update: (id: number, v: Partial<UserFormValues>) => request(userDetailSchema, { method: "PUT", url: `/users/${id}`, data: payload(v) }),
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/users/${id}` }),
};
