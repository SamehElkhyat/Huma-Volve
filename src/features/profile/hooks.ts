"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionKey } from "@/features/auth/hooks";
import { profileApi } from "./api";
import type { ProfileFormValues } from "./schemas";

export const profileKeys = { all: ["profile"] as const };

export const useProfile = () => useQuery({ queryKey: ["profile", "me"], queryFn: profileApi.get });
export const useMyTasks = (page: number) => useQuery({ queryKey: ["profile", "tasks", page], queryFn: () => profileApi.tasks(page), placeholderData: keepPreviousData });
export const useMyFiles = (page: number) => useQuery({ queryKey: ["profile", "files", page], queryFn: () => profileApi.files(page), placeholderData: keepPreviousData });

function useSyncSession() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: profileKeys.all }), qc.invalidateQueries({ queryKey: sessionKey })]);
}

export function useUpdateProfile() {
  const sync = useSyncSession();
  return useMutation({ mutationFn: (v: { values: Partial<ProfileFormValues>; avatar?: File }) => profileApi.update(v.values, v.avatar), onSuccess: sync });
}
export function useRemoveAvatar() {
  const sync = useSyncSession();
  return useMutation({ mutationFn: profileApi.removeAvatar, onSuccess: sync });
}
export const useChangePassword = () => useMutation({ mutationFn: profileApi.changePassword });
