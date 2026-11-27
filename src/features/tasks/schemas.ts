import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";
import { normalizePriority, normalizeStatus, PRIORITIES, TASK_STATUSES, type Priority, type TaskStatus } from "@/shared/domain/task";

const person = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullish(),
  avatar_url: z.string().nullish(),
  job_title: z.string().nullish(),
});

export const taskSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullish(),
  priority: z.string().transform(normalizePriority),
  status: z.string().transform(normalizeStatus),
  due_date: z.string().nullish(),
  completed_at: z.string().nullish(),
  hours_spent: z.number().nullish(),
  project_id: z.number(),
  team_id: z.number().nullish(),
  assigned_to: z.number().nullish(),
  project: z.object({ id: z.number(), name: z.string() }).nullish(),
  team: z.object({ id: z.number(), name: z.string() }).nullish(),
  assignee: person.nullish(),
  creator: person.nullish(),
  attachments_count: z.number().default(0),
  created_at: z.string().nullish(),
});
export type Task = z.infer<typeof taskSchema>;

export const taskPageSchema = dataEnvelope(nestedPageSchema(taskSchema));
export const taskDetailSchema = dataEnvelope(taskSchema);

/** Kanban endpoint: columns are keyed by display name (`Pending`, `In Progress`, ...). */
export const kanbanSchema = dataEnvelope(
  z.object({
    project: z.object({ id: z.number(), name: z.string(), progress_percentage: z.number().nullish() }),
    total_tasks: z.number(),
    columns: z.record(z.string(), z.object({ name: z.string(), count: z.number(), tasks: z.array(taskSchema) })),
  }),
);

export interface Column {
  status: TaskStatus;
  tasks: Task[];
  total: number;
}

/* ---------- Form ---------- */
export const taskFormSchema = z.object({
  name: z.string().trim().min(1, "Task name is required").max(255),
  description: z.string().max(5000).optional(),
  project_id: z.number({ error: "Choose a project" }).int().positive("Choose a project"),
  priority: z.enum(PRIORITIES as unknown as [Priority, ...Priority[]]),
  status: z.enum(TASK_STATUSES as unknown as [TaskStatus, ...TaskStatus[]]),
  due_date: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use a valid date").optional(),
  assigned_to: z.number().int().positive().nullable(),
});
export type TaskFormValues = z.infer<typeof taskFormSchema>;
