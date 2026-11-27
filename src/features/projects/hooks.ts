"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectsApi, type ProjectQuery } from "./api";
import type { ProjectFormValues } from "./schemas";

export const projectKeys = {
  all: ["projects"] as const,
  list: (q: ProjectQuery) => ["projects", "list", q] as const,
  detail: (id: number) => ["projects", "detail", id] as const,
  teams: (id: number) => ["projects", "teams", id] as const,
};

export const useProjects = (q: ProjectQuery, enabled = true) => useQuery({ queryKey: projectKeys.list(q), queryFn: () => projectsApi.list(q), placeholderData: keepPreviousData, enabled });
export const useProject = (id: number) => useQuery({ queryKey: projectKeys.detail(id), queryFn: () => projectsApi.get(id) });
export const useProjectTeams = (id: number) => useQuery({ queryKey: projectKeys.teams(id), queryFn: () => projectsApi.teams(id) });

function useInvalidateProjects() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: projectKeys.all }), qc.invalidateQueries({ queryKey: ["dashboard"] })]);
}

export function useCreateProject() {
  const invalidate = useInvalidateProjects();
  return useMutation({ mutationFn: (v: ProjectFormValues) => projectsApi.create(v), onSuccess: invalidate });
}
export function useUpdateProject(id: number) {
  const invalidate = useInvalidateProjects();
  return useMutation({ mutationFn: (v: Partial<ProjectFormValues>) => projectsApi.update(id, v), onSuccess: invalidate });
}
export function useDeleteProject() {
  const invalidate = useInvalidateProjects();
  return useMutation({ mutationFn: (id: number) => projectsApi.remove(id), onSuccess: invalidate });
}
export function useAssignTeams(id: number) {
  const invalidate = useInvalidateProjects();
  return useMutation({ mutationFn: (teamIds: number[]) => projectsApi.assignTeams(id, teamIds), onSuccess: invalidate });
}
export function useRemoveTeam(id: number) {
  const invalidate = useInvalidateProjects();
  return useMutation({ mutationFn: (teamId: number) => projectsApi.removeTeam(id, teamId), onSuccess: invalidate });
}
