"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { filesApi, type FileQuery, type UploadTarget } from "./api";

export const fileKeys = {
  all: ["files"] as const,
  list: (q: FileQuery) => ["files", "list", q] as const,
};

export const useFiles = (q: FileQuery) => useQuery({ queryKey: fileKeys.list(q), queryFn: () => filesApi.list(q), placeholderData: keepPreviousData });

function useInvalidate() {
  const qc = useQueryClient();
  // File counts appear on project lists, the dashboard and the profile.
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: fileKeys.all }),
      qc.invalidateQueries({ queryKey: ["projects"] }),
      qc.invalidateQueries({ queryKey: ["dashboard"] }),
      qc.invalidateQueries({ queryKey: ["profile"] }),
    ]);
}

export function useUploadFile() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (v: { file: File; target: UploadTarget }) => filesApi.upload(v.file, v.target), onSuccess: invalidate });
}
export function useDeleteFile() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => filesApi.remove(id), onSuccess: invalidate });
}
