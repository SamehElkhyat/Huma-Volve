import { z } from "zod";
import { dataEnvelope, topLevelPageEnvelope } from "@/core/http/envelope";

export const notificationSchema = z.object({
  id: z.string(),
  type: z.string().nullish(),
  title: z.string(),
  message: z.string(),
  data: z.record(z.string(), z.unknown()).nullish(),
  is_read: z.boolean(),
  read_at: z.string().nullish(),
  created_at: z.string(),
});
export type AppNotification = z.infer<typeof notificationSchema>;

export const notificationPageSchema = topLevelPageEnvelope(notificationSchema);
export const unreadCountSchema = dataEnvelope(z.object({ unread_count: z.number() }));
