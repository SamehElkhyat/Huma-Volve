import { request } from "@/core/http/client";
import { projectReportSchema, taskReportSchema, teamReportSchema, userReportSchema } from "./schemas";

/** Only `year` is honoured by the backend (verified: from/to/start_date/date_from are ignored). */
export const reportsApi = {
  projects: async (year?: number) => (await request(projectReportSchema, { method: "GET", url: "/reports/projects", params: { year } })).data,
  tasks: async (year?: number) => (await request(taskReportSchema, { method: "GET", url: "/reports/tasks", params: { year } })).data,
  teams: async (year?: number) => (await request(teamReportSchema, { method: "GET", url: "/reports/teams", params: { year } })).data,
  user: async (userId: number | "me", year?: number) =>
    (await request(userReportSchema, { method: "GET", url: userId === "me" ? "/reports/users" : `/reports/users/${userId}`, params: { year } })).data,
};
