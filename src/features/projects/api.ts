import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema, projectDetailSchema, projectMutationSchema, projectPageSchema, projectTeamsSchema, type ProjectFormValues } from "./schemas";

export interface ProjectQuery {
  page?: number;
  per_page?: number;
  status?: string;
  priority?: string;
  search?: string;
  sort?: "newest" | "oldest";
}

function toPayload(v: Partial<ProjectFormValues>) {
  return cleanParams({
    name: v.name,
    description: v.description,
    start_date: v.start_date,
    deadline: v.deadline,
    priority: v.priority,
    status: v.status,
    teams: v.teams,
  });
}

export const projectsApi = {
  list: async (q: ProjectQuery) => (await request(projectPageSchema, { method: "GET", url: "/projects", params: cleanParams({ per_page: 15, ...q }) })).data,
  get: async (id: number) => (await request(projectDetailSchema, { method: "GET", url: `/projects/${id}/overview` })).data,
  teams: async (id: number) => (await request(projectTeamsSchema, { method: "GET", url: `/projects/${id}/teams` })).data,
  create: (v: ProjectFormValues) => request(projectMutationSchema, { method: "POST", url: "/projects", data: toPayload(v) }),
  update: (id: number, v: Partial<ProjectFormValues>) => request(projectMutationSchema, { method: "PUT", url: `/projects/${id}`, data: toPayload(v) }),
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/projects/${id}` }),
  assignTeams: (id: number, teamIds: number[]) => request(messageResponseSchema, { method: "POST", url: `/projects/${id}/teams`, data: { team_ids: teamIds } }),
  removeTeam: (id: number, teamId: number) => request(messageResponseSchema, { method: "DELETE", url: `/projects/${id}/teams/${teamId}` }),
};
