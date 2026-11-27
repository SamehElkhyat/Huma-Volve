import { z } from "zod";
import { dataEnvelope } from "@/core/http/envelope";

const point = z.object({
  label: z.string(),
  month: z.string(),
  month_number: z.number(),
  is_future: z.boolean().default(false),
});

const chart = <T extends z.ZodRawShape>(extra: T) => z.object({ year: z.number(), data: z.array(point.extend(extra)) });

export const projectReportSchema = dataEnvelope(
  z.object({
    summary: z.object({
      total_projects: z.number(),
      active_projects: z.number(),
      delayed_projects: z.number(),
      completed_projects: z.number(),
      on_hold_projects: z.number(),
      average_completion_rate: z.number(),
    }),
    projects: z.array(
      z.object({
        id: z.number(),
        name: z.string(),
        status: z.string(),
        progress_percentage: z.number(),
        is_delayed: z.boolean().default(false),
        tasks_count: z.number().default(0),
        completed_tasks_count: z.number().default(0),
      }),
    ),
    chart: chart({ projects: z.number(), completed_tasks: z.number() }),
  }),
);

export const taskReportSchema = dataEnvelope(
  z.object({
    summary: z.object({
      total_tasks: z.number(),
      completed_tasks: z.number(),
      in_progress_tasks: z.number(),
      in_review_tasks: z.number(),
      pending_tasks: z.number(),
      overdue_tasks: z.number(),
      completion_rate: z.number(),
      on_time_completion_rate: z.number(),
    }),
    chart: chart({ created_tasks: z.number(), completed_tasks: z.number() }),
  }),
);

export const teamReportSchema = dataEnvelope(
  z.object({
    summary: z.object({ total_teams: z.number(), total_members: z.number(), total_assigned_tasks: z.number() }),
    teams: z.array(
      z.object({
        team_id: z.number(),
        team_name: z.string(),
        members_count: z.number(),
        active_projects_count: z.number(),
        total_tasks: z.number(),
        completed_tasks: z.number(),
        pending_tasks: z.number(),
        completion_rate: z.number(),
        workload_share_percentage: z.number(),
      }),
    ),
  }),
);

export const userReportSchema = dataEnvelope(
  z.object({
    user: z.object({ id: z.number(), name: z.string(), job_title: z.string().nullish() }),
    tasks: z.object({ total_assigned: z.number(), completed: z.number(), overdue: z.number(), completion_rate: z.number(), on_time_rate: z.number() }),
    meetings: z.object({ total_invited: z.number(), attended: z.number(), attendance_rate: z.number() }),
    files: z.object({ uploaded_count: z.number(), formatted_size: z.string().nullish() }),
    productivity: z.object({ score: z.number(), performance_level: z.string() }),
    chart: chart({ created_tasks: z.number(), completed_tasks: z.number() }),
  }),
);

