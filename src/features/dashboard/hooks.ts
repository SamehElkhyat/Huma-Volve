"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";

export const dashboardKey = (year?: number) => ["dashboard", year ?? "current"] as const;

export function useDashboard(year?: number, enabled = true) {
  return useQuery({ queryKey: dashboardKey(year), queryFn: () => dashboardApi.get({ year }), placeholderData: keepPreviousData, enabled });
}
