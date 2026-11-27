import { cleanParams, request } from "@/core/http/client";
import { dashboardSchema } from "./schemas";

export const dashboardApi = {
  get: async (params: { year?: number } = {}) => (await request(dashboardSchema, { method: "GET", url: "/dashboard", params: cleanParams(params) })).data,
};
