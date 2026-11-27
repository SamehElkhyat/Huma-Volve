import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";

const sender = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullish(),
  avatar_url: z.string().nullish(),
  job_title: z.string().nullish(),
});

export const messageSchema = z.object({
  id: z.number(),
  project_id: z.number(),
  message: z.string(),
  is_edited: z.boolean().default(false),
  sender,
  parent: z.object({ id: z.number(), message: z.string(), sender_name: z.string().nullish() }).nullish(),
  attachment: z.object({ id: z.number(), name: z.string(), mime_type: z.string().nullish(), file_size: z.number().nullish(), url: z.string().nullish() }).nullish(),
  mentions: z.array(z.object({ id: z.number(), name: z.string() })).default([]),
  is_read_by_me: z.boolean().default(true),
  readers_count: z.number().default(0),
  created_at: z.string(),
});
export type ChatMessage = z.infer<typeof messageSchema>;

export const messagePageSchema = dataEnvelope(nestedPageSchema(messageSchema));
export const messageDetailSchema = dataEnvelope(messageSchema);
export const unreadSchema = dataEnvelope(z.object({ project_id: z.number(), unread_count: z.number() }));

export interface SendPayload {
  message: string;
  parent_id?: number | null;
  file_attachment_id?: number | null;
  mentions?: number[];
}
