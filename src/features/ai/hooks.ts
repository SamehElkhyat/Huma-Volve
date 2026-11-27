"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiApi } from "./api";

export const useAsk = () => useMutation({ mutationFn: (v: { query: string; projectId?: number }) => aiApi.ask(v.query, v.projectId) });
export const useAiSettings = () => useQuery({ queryKey: ["ai", "settings"], queryFn: aiApi.settings });
export function useUpdateAiSettings() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: aiApi.updateSettings, onSuccess: () => qc.invalidateQueries({ queryKey: ["ai", "settings"] }) });
}
