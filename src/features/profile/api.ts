import { cleanParams, request } from "@/core/http/client";
import { authResponseSchema, messageResponseSchema } from "@/features/auth/schemas";
import { myFilesSchema, myTasksSchema, profileSchema, type PasswordFormValues, type ProfileFormValues } from "./schemas";

export const profileApi = {
  get: async () => (await request(profileSchema, { method: "GET", url: "/auth/me" })).data,
  /** POST (not PUT) multipart, as documented: PHP does not parse uploads on PUT. */
  update: (v: Partial<ProfileFormValues>, avatar?: File) => {
    const form = new FormData();
    for (const [k, val] of Object.entries(cleanParams(v))) form.append(k, String(val));
    if (avatar) form.append("avatar", avatar);
    return request(authResponseSchema, { method: "POST", url: "/auth/profile", data: form });
  },
  removeAvatar: () => request(authResponseSchema, { method: "DELETE", url: "/auth/profile/avatar" }),
  changePassword: (v: PasswordFormValues) => request(messageResponseSchema, { method: "PUT", url: "/auth/password", data: v }),
  tasks: async (page: number) => (await request(myTasksSchema, { method: "GET", url: "/auth/profile/tasks", params: { page, per_page: 10 } })).data,
  files: async (page: number) => (await request(myFilesSchema, { method: "GET", url: "/auth/profile/files", params: { page, per_page: 10 } })).data,
};
