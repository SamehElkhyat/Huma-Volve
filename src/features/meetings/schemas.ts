import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";
import { PRIORITIES, type Priority } from "@/shared/domain/task";

export const participantSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullish(),
  avatar_url: z.string().nullish(),
  job_title: z.string().nullish(),
  attended: z.boolean().nullish(),
});

/** The backend returns action items either as plain strings or as { title, suggested_assignee, priority }. */
const actionItem = z
  .union([z.string(), z.object({ title: z.string(), suggested_assignee: z.string().nullish(), priority: z.string().nullish() }).passthrough()])
  .transform((v) =>
    typeof v === "string"
      ? { title: v, assignee: null as string | null, priority: null as string | null }
      : { title: v.title, assignee: v.suggested_assignee ?? null, priority: v.priority ?? null },
  );

/** assigned_tasks is either ["Name: task"] or { "Name": "task" }; normalised to display strings. */
const assignedTasks = z
  .union([z.array(z.string()), z.record(z.string(), z.string())])
  .transform((v) => (Array.isArray(v) ? v : Object.entries(v).map(([who, what]) => `${who}: ${what}`)));

export const summarySchema = z.object({
  id: z.number(),
  meeting_id: z.number(),
  summary: z.string().nullish(),
  decisions_made: z.array(z.string()).default([]),
  action_items: z.array(actionItem).default([]),
  assigned_tasks: assignedTasks.default([]),
  risks: z.array(z.string()).default([]),
  next_steps: z.array(z.string()).default([]),
  generated_by_ai: z.boolean().default(false),
  updated_at: z.string().nullish(),
});
export type MeetingSummary = z.infer<typeof summarySchema>;

export const meetingSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullish(),
  meeting_date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  meeting_link: z.string().nullish(),
  status: z.string(),
  project_id: z.number(),
  project: z.object({ id: z.number(), name: z.string() }).nullish(),
  creator: z.object({ id: z.number(), name: z.string() }).nullish(),
  participants_count: z.number().default(0),
  participants: z.array(participantSchema).default([]),
  summary: summarySchema.nullish(),
});
export type Meeting = z.infer<typeof meetingSchema>;

export const meetingPageSchema = dataEnvelope(nestedPageSchema(meetingSchema));
export const meetingDetailSchema = dataEnvelope(meetingSchema);
export const summaryResponseSchema = dataEnvelope(summarySchema);

/* ---------- Forms ---------- */
export const meetingFormSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(255),
    description: z.string().max(5000).optional(),
    project_id: z.number({ error: "Choose a project" }).int().positive("Choose a project"),
    meeting_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Choose a start time"),
    end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Choose an end time"),
    // The backend requires a link even though the Postman docs mark it optional (verified: 422 without it).
    meeting_link: z.string().trim().min(1, "A meeting link is required").pipe(z.url("Enter a valid URL")),
    participants: z.array(z.number()),
  })
  .refine((v) => v.end_time > v.start_time, { path: ["end_time"], message: "End time must be after the start time" });
export type MeetingFormValues = z.infer<typeof meetingFormSchema>;

export const summaryFormSchema = z.object({
  summary: z.string().trim().min(1, "Summary is required"),
  decisions: z.string(),
});
export type SummaryFormValues = z.infer<typeof summaryFormSchema>;

export const convertFormSchema = z.object({
  default_priority: z.enum(PRIORITIES as unknown as [Priority, ...Priority[]]),
  default_due_date: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/).optional(),
});
export type ConvertFormValues = z.infer<typeof convertFormSchema>;

export const MEETING_STATUS_STYLE: Record<string, string> = {
  Scheduled: "text-primary bg-primary-soft",
  Completed: "text-success bg-success-soft",
  Cancelled: "text-danger bg-danger-soft",
};
