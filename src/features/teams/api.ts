import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { teamDetailSchema, teamPageSchema, teamRolesSchema, type MemberAssignment, type TeamFormValues } from "./schemas";

export interface TeamQuery {
  page?: number;
  per_page?: number;
  search?: string;
}

export const teamsApi = {
  list: async (q: TeamQuery = {}) => (await request(teamPageSchema, { method: "GET", url: "/teams", params: cleanParams({ per_page: 15, ...q }) })).data,
  get: async (id: number) => (await request(teamDetailSchema, { method: "GET", url: `/teams/${id}` })).data,
  roles: async () => (await request(teamRolesSchema, { method: "GET", url: "/team-roles" })).data.roles,
  create: (v: TeamFormValues, members: MemberAssignment[]) =>
    request(teamDetailSchema, { method: "POST", url: "/teams", data: cleanParams({ ...v, members: members.length ? members : undefined }) }),
  update: (id: number, v: TeamFormValues) => request(teamDetailSchema, { method: "PUT", url: `/teams/${id}`, data: v }),
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/teams/${id}` }),
  assignMembers: (id: number, members: MemberAssignment[]) => request(messageResponseSchema, { method: "POST", url: `/teams/${id}/members`, data: { members } }),
  removeMember: (id: number, userId: number) => request(messageResponseSchema, { method: "DELETE", url: `/teams/${id}/members/${userId}` }),
};
