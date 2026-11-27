import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";

export const fileSchema = z.object({
  id: z.number(),
  name: z.string(),
  file_size: z.number().nullish(),
  file_size_formatted: z.string().nullish(),
  mime_type: z.string().nullish(),
  project_id: z.number().nullish(),
  task_id: z.number().nullish(),
  uploaded_by_id: z.number().nullish(),
  project: z.object({ id: z.number(), name: z.string() }).nullish(),
  task: z.object({ id: z.number(), name: z.string() }).nullish(),
  uploader: z.object({ id: z.number(), name: z.string() }).nullish(),
  created_at: z.string(),
});
export type FileItem = z.infer<typeof fileSchema>;

export const filePageSchema = dataEnvelope(nestedPageSchema(fileSchema));
export const fileDetailSchema = dataEnvelope(fileSchema);

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // backend limit: 20MB

export const downloadUrl = (id: number) => `/api/proxy/files/${id}/download`;
