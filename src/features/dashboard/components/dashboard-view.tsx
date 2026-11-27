"use client";

import { useState } from "react";
import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { ErrorState } from "@/shared/ui/states";
import { useDashboard } from "../hooks";
import { AskAiCard } from "./ask-ai-card";
import { ActiveProjectsCard, RecentFilesCard, RecentTasksCard, TeamsCard, UpcomingMeetingsCard } from "./dashboard-lists";
import { OverviewChart } from "./overview-chart";
import { SummaryCards } from "./summary-cards";

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-40 rounded-card" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-[285px] rounded-card" />
        <div className="grid gap-6 sm:grid-cols-2">
          <Skeleton className="h-[276px] rounded-card" />
          <Skeleton className="h-[276px] rounded-card" />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[414px] rounded-card" />
        ))}
      </div>
    </div>
  );
}

export function DashboardView() {
  // `undefined` = let the backend pick the current year (avoids reading the clock during prerender).
  const [year, setYear] = useState<number | undefined>(undefined);
  const current = useDashboard(undefined);
  const selected = useDashboard(year, year !== undefined);
  const { data, isPending, isError, error, refetch } = year === undefined ? current : selected;

  if (isPending) return <DashboardSkeleton />;
  if (isError)
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load the dashboard" />
      </Card>
    );

  const t = data.overview.tasks;
  const currentYear = current.data?.project_overview.year ?? data.project_overview.year;
  return (
    <div className="flex flex-col gap-6">
      <SummaryCards
        total={t.total}
        pending={{ value: t.pending, pct: t.pending_percentage }}
        inProgress={{ value: t.in_progress, pct: t.in_progress_percentage }}
        completed={{ value: t.completed, pct: t.completed_percentage }}
        completionRate={t.completion_rate}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <OverviewChart data={data.project_overview.data} year={data.project_overview.year} currentYear={currentYear} onYearChange={(y) => setYear(y === currentYear ? undefined : y)} />
        <div className="grid gap-6 sm:grid-cols-2">
          <ActiveProjectsCard items={data.active_projects.items} />
          <RecentFilesCard items={data.recent_files.items} />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <RecentTasksCard items={data.tasks.items} />
        <TeamsCard items={data.teams.items} />
        <UpcomingMeetingsCard items={data.upcoming_meetings.items} />
        <AskAiCard />
      </div>
    </div>
  );
}
