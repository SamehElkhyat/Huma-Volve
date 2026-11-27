import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";
import { messageResponseSchema } from "@/features/auth/schemas";
import { normalizePriority, PRIORITIES, type Priority } from "@/shared/domain/task";

/** Values seen live: Pending, In Progress, On Hold, Completed, Cancelled (docs also list Planning). */
export const PROJECT_STATUSES = ["Planning", "Pending", "In Progress", "On Hold", "Completed", "Cancelled"] as const;

const teamRef = z.object({ id: z.number(), name: z.string() });
const priority = z.string().transform(normalizePriority);

export const projectListItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullish(),
  start_date: z.string().nullish(),
  deadline: z.string().nullish(),
  status: z.string(),
  priority,
  progress_percentage: z.number(),
  files_count: z.number().default(0),
  teams: z.array(teamRef).default([]),
  created_at: z.string().nullish(),
});
export type ProjectListItem = z.infer<typeof projectListItemSchema>;
export const projectPageSchema = dataEnvelope(nestedPageSchema(projectListItemSchema));

const teamSummary = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullish(),
  members_count: z.number().default(0),
  active_projects_count: z.number().default(0),
});

const stats = z.object({
  total: z.number(),
  pending: z.number(),
  in_progress: z.number(),
  in_review: z.number(),
  completed: z.number(),
  completion_rate: z.number(),
});

const member = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullish(),
  avatar_url: z.string().nullish(),
  job_title: z.string().nullish(),
  role: z.string().nullish(),
});

export const projectDetailSchema = dataEnvelope(
  z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    status: z.string(),
    priority,
    progress_percentage: z.number(),
    due_date_indicator: z.object({
      start_date: z.string().nullish(),
      deadline: z.string().nullish(),
      total_days: z.number().nullish(),
      days_remaining: z.number().nullish(),
      is_overdue: z.boolean().default(false),
    }),
    tasks_statistics: stats,
    counts: z.object({ files: z.number(), meetings: z.number(), messages: z.number(), teams: z.number(), direct_members: z.number() }),
    teams: z.array(teamSummary).default([]),
    direct_members: z.array(member).default([]),
    creator: z.object({ id: z.number(), name: z.string() }).nullish(),
    chart: z
      .object({
        year: z.number(),
        data: z.array(z.object({ label: z.string(), created_tasks: z.number(), completed_tasks: z.number() })),
      })
      .nullish(),
  }),
);
export type ProjectDetail = z.infer<typeof projectDetailSchema>["data"];

const projectTeamMember = z.object({
  id: z.number(),
  name: z.string(),
  avatar_url: z.string().nullish(),
  role_in_team: z.string().nullish(),
  is_leader: z.boolean().default(false),
  tasks_completed: z.number().default(0),
  tasks_total: z.number().default(0),
  tasks_ratio: z.string().nullish(),
  progress_percentage: z.number().default(0),
});
export const projectTeamsSchema = dataEnvelope(
  z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      completion_percentage: z.number().default(0),
      total_tasks: z.number().default(0),
      completed_tasks: z.number().default(0),
      members: z.array(projectTeamMember).default([]),
    }),
  ),
);
export type ProjectTeam = z.infer<typeof projectTeamsSchema>["data"][number];

export const projectMutationSchema = dataEnvelope(z.object({ id: z.number() }).passthrough());
export { messageResponseSchema };

/* ---------- Form ---------- */
const date = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use a valid date");
export const projectFormSchema = z
  .object({
    name: z.string().trim().min(1, "Project name is required").max(255),
    description: z.string().max(5000).optional(),
    start_date: date.optional(),
    deadline: date.optional(),
    priority: z.enum(PRIORITIES as unknown as [Priority, ...Priority[]]),
    status: z.string().min(1),
    teams: z.array(z.number()),
  })
  .refine((v) => !v.start_date || !v.deadline || v.deadline >= v.start_date, { path: ["deadline"], message: "Deadline cannot be before the start date" });
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
