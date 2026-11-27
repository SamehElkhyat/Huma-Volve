import { request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { aiSettingsSchema, askResponseSchema } from "./schemas";

export const aiApi = {
  /** Body field is `query` (verified live: `prompt`, as the Postman description says, is rejected with 422). */
  ask: async (query: string, projectId?: number) =>
    (await request(askResponseSchema, { method: "POST", url: "/ai/ask", data: projectId ? { query, project_id: projectId } : { query }, timeout: 90_000 })).data,
  settings: async () => (await request(aiSettingsSchema, { method: "GET", url: "/ai/settings" })).data,
  updateSettings: (settings: { key: string; value: string | boolean | number | string[] }[]) =>
    request(messageResponseSchema, { method: "PUT", url: "/ai/settings", data: { settings } }),
};
