"use client";

import { CalendarClock, CalendarDays, CircleDot, ListChecks } from "lucide-react";
import type { ReactNode } from "react";
import { PRIORITY_TEXT } from "@/shared/domain/task";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card, CardTitle } from "@/shared/ui/card";
import { MonthlyFlowChart, MonthlyLegend } from "@/shared/ui/monthly-chart";
import { EmptyState } from "@/shared/ui/states";
import type { ProjectDetail } from "../schemas";

function Detail({ icon, tint, label, children }: { icon: ReactNode; tint: string; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("flex size-[52px] shrink-0 items-center justify-center rounded-full [&>svg]:size-6", tint)} aria-hidden>
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <span className="text-muted text-xs">{label}</span>
        <span className="text-ink text-base font-medium">{children}</span>
      </div>
    </div>
  );
}

function ProgressDonut({ stats, percent }: { stats: ProjectDetail["tasks_statistics"]; percent: number }) {
  const total = stats.total || 1;
  const r = 80;
  const c = 2 * Math.PI * r;
  const segments = [
    { value: stats.completed, color: "var(--color-success)" },
    { value: stats.in_progress + stats.in_review, color: "var(--color-primary)" },
    { value: stats.pending, color: "var(--color-secondary-50)" },
  ];
  let offset = 0;
  return (
    <div className="relative size-[178px]" role="img" aria-label={`${Math.round(percent)}% of the project completed`}>
      <svg viewBox="0 0 178 178" className="size-full -rotate-90">
        <circle cx="89" cy="89" r={r} fill="none" stroke="var(--color-secondary-50)" strokeWidth="18" />
        {stats.total > 0
          ? segments.map((s, i) => {
              const len = (s.value / total) * c;
              const el = <circle key={i} cx="89" cy="89" r={r} fill="none" stroke={s.color} strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />;
              offset += len;
              return el;
            })
          : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-ink text-base font-medium">{Math.round(percent)}%</span>
        <span className="text-ink text-xs">Project Completed</span>
      </div>
    </div>
  );
}

export function ProjectOverviewTab({ project }: { project: ProjectDetail }) {
  const s = project.tasks_statistics;
  const due = project.due_date_indicator;
  const legend = [
    { label: "Pending tasks", value: s.pending, dot: "bg-secondary-50" },
    { label: "In progress tasks", value: s.in_progress + s.in_review, dot: "bg-primary" },
    { label: "Completed tasks", value: s.completed, dot: "bg-success" },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,864fr)_minmax(0,416fr)]">
      <div className="flex min-w-0 flex-col gap-8">
        <Card className="flex flex-col gap-5">
          <CardTitle>Description</CardTitle>
          <p className="text-secondary-700 text-base">{project.description?.trim() || "No description provided."}</p>
        </Card>
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Project overview</CardTitle>
            <MonthlyLegend />
          </div>
          {project.chart ? (
            <MonthlyFlowChart data={project.chart.data} height={241} ariaLabel={`Tasks created and completed per month in ${project.chart.year}`} />
          ) : (
            <EmptyState title="No activity data yet" />
          )}
        </Card>
        <Card className="flex flex-col gap-6">
          <CardTitle>Project Details</CardTitle>
          <div className="grid gap-6 sm:grid-cols-2">
            <Detail icon={<CalendarDays className="text-violet-600" />} tint="bg-violet-soft" label="Start Date">
              {formatDate(due.start_date)}
            </Detail>
            <Detail icon={<CalendarClock className="text-danger" />} tint="bg-[#FFEDE6]" label="Deadline">
              {formatDate(due.deadline)}
            </Detail>
            <Detail icon={<CircleDot className="text-danger" />} tint="bg-danger-soft" label="Priority">
              <span className={PRIORITY_TEXT[project.priority]}>{project.priority}</span>
            </Detail>
            <Detail icon={<ListChecks className="text-secondary" />} tint="bg-[#EBE8EB]" label="Total Tasks">
              {s.total}
            </Detail>
          </div>
        </Card>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <Card className="flex flex-col items-center gap-10">
          <CardTitle className="self-start">Project Progress</CardTitle>
          <ProgressDonut stats={s} percent={project.progress_percentage} />
          <ul className="flex flex-wrap justify-center gap-x-10 gap-y-4">
            {legend.map((l) => (
              <li key={l.label} className="flex flex-col items-center gap-4">
                <span className="text-ink text-base font-medium">
                  {l.value}/<span className="text-black/20">{s.total}</span>
                </span>
                <span className="text-muted flex items-center gap-2 text-xs">
                  <span className={cn("size-2 rounded-full", l.dot)} aria-hidden />
                  {l.label}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col gap-5">
          <CardTitle>Team Members</CardTitle>
          {project.direct_members.length === 0 ? (
            <EmptyState title="No direct members" description="Members arrive through the assigned teams." />
          ) : (
            <ul className="flex flex-col gap-4">
              {project.direct_members.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <Avatar name={m.name} src={m.avatar_url} size={40} className="ring-secondary-50 ring-2" />
                  <span className="min-w-0 flex-1">
                    <span className="text-secondary block truncate text-sm">{m.name}</span>
                    {m.role ? <span className="text-secondary-700 block text-xs">{m.role}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
