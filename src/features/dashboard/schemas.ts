import { z } from "zod";
import { dataEnvelope } from "@/core/http/envelope";
import { normalizePriority, normalizeStatus } from "@/shared/domain/task";

const pagination = z.object({ current_page: z.number(), per_page: z.number(), total: z.number() });
const ref = z.object({ id: z.number(), name: z.string() });
const person = z.object({ id: z.number(), name: z.string(), avatar_url: z.string().nullish() });

const taskStats = z.object({
  total: z.number(),
  pending: z.number(),
  in_progress: z.number(),
  in_review: z.number(),
  completed: z.number(),
  pending_percentage: z.number(),
  in_progress_percentage: z.number(),
  in_review_percentage: z.number(),
  completed_percentage: z.number(),
  overdue: z.number(),
  assigned_to_me: z.number(),
  completion_rate: z.number(),
});

const monthPoint = z.object({
  label: z.string(),
  month: z.string(),
  month_number: z.number(),
  year: z.number(),
  is_future: z.boolean(),
  projects: z.number(),
  created_tasks: z.number(),
  completed_tasks: z.number(),
});

export const dashboardSchema = dataEnvelope(
  z.object({
    overview: z.object({
      projects: z.object({ total: z.number(), active: z.number(), completed: z.number(), average_progress: z.number() }),
      tasks: taskStats,
      meetings: z.object({ upcoming_count: z.number() }),
      teams: z.object({ total: z.number() }),
    }),
    project_overview: z.object({ year: z.number(), data: z.array(monthPoint) }),
    active_projects: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          progress: z.number(),
          tasks_total: z.number().nullish(),
          tasks_completed: z.number().nullish(),
        }),
      ),
      pagination,
    }),
    tasks: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          priority: z.string().transform(normalizePriority),
          status: z.string().transform(normalizeStatus),
          status_label: z.string(),
          due_date: z.string().nullish(),
          project: ref.nullish(),
          assignee: person.nullish(),
        }),
      ),
      pagination,
    }),
    teams: z.object({
      items: z.array(z.object({ id: z.number(), name: z.string(), description: z.string().nullish(), members_count: z.number(), projects_count: z.number() })),
      pagination,
    }),
    upcoming_meetings: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          title: z.string(),
          date: z.string(),
          start_time: z.string(),
          end_time: z.string(),
          meeting_link: z.string().nullish(),
          project: ref.nullish(),
          creator: ref.nullish(),
          participants: z.array(person),
        }),
      ),
    }),
    recent_files: z.object({
      items: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          mime_type: z.string().nullish(),
          file_size_formatted: z.string().nullish(),
          download_url: z.string(),
          uploaded_by: ref.nullish(),
          project: ref.nullish(),
          created_at: z.string(),
        }),
      ),
      pagination,
    }),
  }),
);

export type Dashboard = z.infer<typeof dashboardSchema>["data"];
