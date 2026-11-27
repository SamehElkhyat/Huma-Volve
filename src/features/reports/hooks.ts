"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { reportsApi } from "./api";

const opts = { placeholderData: keepPreviousData, staleTime: 60_000 };

export const useProjectReport = (year?: number) => useQuery({ queryKey: ["reports", "projects", year], queryFn: () => reportsApi.projects(year), ...opts });
export const useTaskReport = (year?: number) => useQuery({ queryKey: ["reports", "tasks", year], queryFn: () => reportsApi.tasks(year), ...opts });
export const useTeamReport = (year?: number) => useQuery({ queryKey: ["reports", "teams", year], queryFn: () => reportsApi.teams(year), ...opts });
export const useUserReport = (userId: number | "me", year?: number) => useQuery({ queryKey: ["reports", "user", userId, year], queryFn: () => reportsApi.user(userId, year), ...opts });
