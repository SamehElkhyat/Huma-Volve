import { cleanParams, request } from "@/core/http/client";
import { messageResponseSchema } from "@/features/auth/schemas";
import { fileDetailSchema, filePageSchema } from "./schemas";

export interface FileQuery {
  page?: number;
  per_page?: number;
  project_id?: number;
  task_id?: number;
  search?: string;
}

export type UploadTarget = {
  project_id?: number;
  task_id?: number;
  name?: string;
};

export const filesApi = {
  list: async (q: FileQuery) => (await request(filePageSchema, { method: "GET", url: "/files", params: cleanParams({ per_page: 15, ...q }) })).data,
  upload: async (file: File, target: UploadTarget) => {
    const form = new FormData();
    form.append("file", file);
    for (const [k, v] of Object.entries(cleanParams(target))) form.append(k, String(v));
    return (await request(fileDetailSchema, { method: "POST", url: "/files", data: form })).data;
  },
  remove: (id: number) => request(messageResponseSchema, { method: "DELETE", url: `/files/${id}` }),
};
