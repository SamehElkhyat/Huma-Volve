"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teamsApi, type TeamQuery } from "./api";
import type { MemberAssignment, TeamFormValues } from "./schemas";

export const teamKeys = {
  all: ["teams"] as const,
  list: (q: TeamQuery) => ["teams", "list", q] as const,
  detail: (id: number) => ["teams", "detail", id] as const,
  roles: ["teams", "roles"] as const,
};

export const useTeams = (q: TeamQuery = {}) => useQuery({ queryKey: teamKeys.list(q), queryFn: () => teamsApi.list(q), placeholderData: keepPreviousData });
export const useTeam = (id: number) => useQuery({ queryKey: teamKeys.detail(id), queryFn: () => teamsApi.get(id) });
export const useTeamRoles = () => useQuery({ queryKey: teamKeys.roles, queryFn: teamsApi.roles, staleTime: Infinity });

function useInvalidate() {
  const qc = useQueryClient();
  // Team changes also alter project team progress and the dashboard.
  return () => Promise.all([qc.invalidateQueries({ queryKey: teamKeys.all }), qc.invalidateQueries({ queryKey: ["projects"] }), qc.invalidateQueries({ queryKey: ["dashboard"] })]);
}

export function useCreateTeam() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: { form: TeamFormValues; members: MemberAssignment[] }) => teamsApi.create(v.form, v.members), onSuccess: invalidate });
}
export function useUpdateTeam(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: TeamFormValues) => teamsApi.update(id, v), onSuccess: invalidate });
}
export function useDeleteTeam() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => teamsApi.remove(id), onSuccess: invalidate });
}
export function useAssignMembers(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (members: MemberAssignment[]) => teamsApi.assignMembers(id, members), onSuccess: invalidate });
}
export function useRemoveMember(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (userId: number) => teamsApi.removeMember(id, userId), onSuccess: invalidate });
}
