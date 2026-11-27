"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi, type UserQuery } from "./api";
import type { UserFormValues } from "./schemas";

export const userKeys = {
  all: ["users"] as const,
  list: (q: UserQuery) => ["users", "list", q] as const,
};

export const useUsers = (q: UserQuery = {}, enabled = true) => useQuery({ queryKey: userKeys.list(q), queryFn: () => usersApi.list(q), placeholderData: keepPreviousData, enabled });

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: userKeys.all });
}
export function useCreateUser() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: UserFormValues) => usersApi.create(v), onSuccess: invalidate });
}
export function useUpdateUser(id: number) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: Partial<UserFormValues>) => usersApi.update(id, v), onSuccess: invalidate });
}
export function useDeleteUser() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => usersApi.remove(id), onSuccess: invalidate });
}
