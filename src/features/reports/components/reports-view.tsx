"use client";

import { Download } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { useUsers } from "@/features/users/hooks";
import { PageHeader } from "@/shared/layout/page-header";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { ProgressBar } from "@/shared/ui/progress";
import { Select } from "@/shared/ui/select";
import { SeriesChart, SeriesLegend, type Series } from "@/shared/ui/series-chart";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { reportsApi } from "../api";
import { useProjectReport, useTaskReport, useTeamReport, useUserReport } from "../hooks";

const TASK_SERIES: Series[] = [
  { key: "created_tasks", label: "Created", color: "var(--color-primary)" },
  { key: "completed_tasks", label: "Completed", color: "var(--color-success)" },
];
const PROJECT_SERIES: Series[] = [
  { key: "projects", label: "Projects", color: "var(--color-primary)" },
  { key: "completed_tasks", label: "Completed tasks", color: "var(--color-success)" },
];

function Kpi({ title, value, caption, loading }: { title: string; value: string; caption: ReactNode; loading: boolean }) {
  return (
    <Card className="flex flex-col gap-4 p-4 sm:min-h-[174px]">
      <CardTitle className="text-xl sm:text-2xl">{title}</CardTitle>
      {loading ? <Skeleton className="h-12 w-32" /> : <span className="text-ink text-4xl font-semibold sm:text-[49px] sm:leading-[1.2]">{value}</span>}
      <span className="text-ink text-xs">{caption}</span>
    </Card>
  );
}

function ChartCard({ title, actions, children, error, onRetry }: { title: string; actions?: ReactNode; children: ReactNode; error?: unknown; onRetry?: () => void }) {
  return (
    <Card className="flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="text-xl sm:text-2xl">{title}</CardTitle>
        <div className="flex items-center gap-4">{actions}</div>
      </div>
      {error ? <ErrorState error={error} onRetry={onRetry} title="Couldn't load this report" /> : children}
    </Card>
  );
}

const csv = (rows: (string | number)[][]) => rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

type ExportType = "projects" | "tasks" | "teams" | "me";

function ExportCard({ year }: { year?: number }) {
  const [type, setType] = useState<ExportType>("projects");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const stamp = year ?? new Date().getFullYear();
      if (type === "projects") {
        const r = await reportsApi.projects(year);
        download(`projects-report-${stamp}.csv`, csv([["Project", "Status", "Progress %", "Delayed", "Tasks", "Completed tasks"], ...r.projects.map((p) => [p.name, p.status, p.progress_percentage, p.is_delayed ? "yes" : "no", p.tasks_count, p.completed_tasks_count])]));
      } else if (type === "tasks") {
        const r = await reportsApi.tasks(year);
        download(`tasks-report-${stamp}.csv`, csv([["Month", "Created", "Completed"], ...r.chart.data.map((d) => [d.label, d.created_tasks, d.completed_tasks])]));
      } else if (type === "teams") {
        const r = await reportsApi.teams(year);
        download(`teams-report-${stamp}.csv`, csv([["Team", "Members", "Tasks", "Completed", "Pending", "Completion %", "Workload %"], ...r.teams.map((t) => [t.team_name, t.members_count, t.total_tasks, t.completed_tasks, t.pending_tasks, t.completion_rate, t.workload_share_percentage])]));
      } else {
        const r = await reportsApi.user("me", year);
        download(`my-productivity-${stamp}.csv`, csv([["Month", "Created", "Completed"], ...r.chart.data.map((d) => [d.label, d.created_tasks, d.completed_tasks])]));
      }
      toast.success("Report exported");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ChartCard title="Export a detailed report">
      <div className="flex flex-1 flex-col justify-between gap-6">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-body text-xs">Report type</span>
            <Select variant="field" wrapperClassName="w-full" className="h-12" value={type} onChange={(e) => setType(e.target.value as ExportType)}>
              <option value="projects">Projects report</option>
              <option value="tasks">Task productivity (monthly)</option>
              <option value="teams">Team performance</option>
              <option value="me">My productivity (monthly)</option>
            </Select>
          </label>
          <p className="text-body text-sm">Downloads the data shown for {year ?? "the current year"} as a CSV file.</p>
        </div>
        <Button onClick={run} loading={busy} leftIcon={<Download className="size-4" />} className="self-end">
          Export CSV
        </Button>
      </div>
    </ChartCard>
  );
}

export function ReportsView() {
  const session = useSession();
  const isManager = can(session.data?.roles, "reports.members");
  const [year, setYear] = useState<number | undefined>(undefined);
  const [worker, setWorker] = useState<number | "me">("me");
  const tasks = useTaskReport(year);
  const projects = useProjectReport(year);
  const teams = useTeamReport(year);
  const user = useUserReport(worker, year);
  const users = useUsers({ per_page: 100 }, isManager);

  const shownYear = tasks.data?.chart.year ?? projects.data?.chart.year;
  const years = shownYear ? [shownYear, shownYear - 1, shownYear - 2] : [];
  const avgTeam = teams.data && teams.data.teams.length ? teams.data.teams.reduce((s, t) => s + t.completion_rate, 0) / teams.data.teams.length : 0;
  const t = tasks.data?.summary;

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          years.length ? (
            <Select aria-label="Year" value={shownYear} onChange={(e) => setYear(Number(e.target.value) === years[0] ? undefined : Number(e.target.value))}>
              {years.map((y, i) => (
                <option key={y} value={y}>
                  {i === 0 ? `${y} (this year)` : y}
                </option>
              ))}
            </Select>
          ) : null
        }
      />
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        <Kpi title="Task Completion Rate" value={`${Math.round(t?.completion_rate ?? 0)} %`} loading={tasks.isPending} caption={t ? `${t.completed_tasks} of ${t.total_tasks} tasks completed` : ""} />
        <Kpi title="Projects Completion Rate" value={`${Math.round(projects.data?.summary.average_completion_rate ?? 0)} %`} loading={projects.isPending} caption={projects.data ? `${projects.data.summary.completed_projects} of ${projects.data.summary.total_projects} projects completed` : ""} />
        <Kpi title="Teams Activity Rate" value={`${Math.round(avgTeam)} %`} loading={teams.isPending} caption={teams.data ? `Average completion across ${teams.data.summary.total_teams} teams` : ""} />
      </div>

      <div className="mt-6 grid gap-4 md:gap-6 lg:grid-cols-2">
        <ChartCard title="Tasks Created vs Completed" actions={<SeriesLegend series={TASK_SERIES} />} error={tasks.error} onRetry={() => tasks.refetch()}>
          {tasks.isPending ? <Skeleton className="h-[220px]" /> : <SeriesChart kind="bar" xKey="month" series={TASK_SERIES} data={tasks.data!.chart.data.map((d) => ({ ...d, month: d.label.split(" ")[0] }))} ariaLabel="Tasks created versus completed per month" />}
          {t ? (
            <p className="text-body text-xs">
              On-time completion {Math.round(t.on_time_completion_rate)}% · {t.overdue_tasks} overdue
            </p>
          ) : null}
        </ChartCard>
        <ChartCard title="Projects Progress" actions={<SeriesLegend series={PROJECT_SERIES} />} error={projects.error} onRetry={() => projects.refetch()}>
          {projects.isPending ? <Skeleton className="h-[220px]" /> : <SeriesChart kind="line" xKey="month" series={PROJECT_SERIES} data={projects.data!.chart.data.map((d) => ({ ...d, month: d.label.split(" ")[0] }))} ariaLabel="Projects and completed tasks per month" />}
          {projects.data ? (
            <p className="text-body text-xs">
              {projects.data.summary.active_projects} active · {projects.data.summary.delayed_projects} delayed · {projects.data.summary.on_hold_projects} on hold
            </p>
          ) : null}
        </ChartCard>
        <ChartCard
          title="Worker Activity Rate"
          actions={
            isManager ? (
              <Select variant="pill" wrapperClassName="max-w-[10rem]" aria-label="Team member" value={worker} onChange={(e) => setWorker(e.target.value === "me" ? "me" : Number(e.target.value))}>
                <option value="me">Me</option>
                {users.data?.items
                  .filter((u) => u.id !== session.data?.id)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
              </Select>
            ) : (
              <span className="text-secondary text-xs font-medium">Me</span>
            )
          }
          error={user.error}
          onRetry={() => user.refetch()}
        >
          {user.isPending ? (
            <Skeleton className="h-[220px]" />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <span>
                  <strong className="text-2xl">{Math.round(user.data!.productivity.score)}%</strong> productivity · {user.data!.productivity.performance_level}
                </span>
                <span className="text-body text-xs">
                  {user.data!.tasks.completed}/{user.data!.tasks.total_assigned} tasks · {Math.round(user.data!.meetings.attendance_rate)}% meeting attendance
                </span>
              </div>
              <SeriesChart kind="line" xKey="month" series={TASK_SERIES} height={180} data={user.data!.chart.data.map((d) => ({ ...d, month: d.label.split(" ")[0] }))} ariaLabel={`Monthly activity for ${user.data!.user.name}`} />
            </>
          )}
        </ChartCard>
        <ExportCard year={year} />
      </div>

      <Card className="mt-6 p-4 md:mt-6">
        <CardTitle className="mb-4 text-xl sm:text-2xl">Team Performance</CardTitle>
        {teams.isPending ? (
          <Skeleton className="h-40" />
        ) : teams.isError ? (
          <ErrorState error={teams.error} onRetry={() => teams.refetch()} />
        ) : teams.data.teams.length === 0 ? (
          <EmptyState title="No teams to report on" />
        ) : (
          <ul className="divide-line divide-y">
            {teams.data.teams.map((tm) => (
              <li key={tm.team_id} className="grid items-center gap-x-6 gap-y-2 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)_auto]">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{tm.team_name}</span>
                  <span className="text-body block text-xs">
                    {tm.members_count} members · {tm.active_projects_count} projects
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <ProgressBar value={tm.completion_rate} height={6} label={`${tm.team_name} completion`} />
                  <span className="text-secondary-700 w-10 shrink-0 text-right text-xs">{Math.round(tm.completion_rate)}%</span>
                </span>
                <span className="text-secondary-700 text-xs">
                  {tm.completed_tasks}/{tm.total_tasks} tasks · {Math.round(tm.workload_share_percentage)}% of workload
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
