"use client";

import { CalendarDays, CheckCircle2, Clock, FileText, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FilesPanelStatic } from "@/features/files/components/files-panel-static";
import { PRIORITY_STYLES } from "@/shared/domain/task";
import { cn } from "@/shared/lib/cn";
import { formatDate, formatRelative } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useMyTasks, useProfile } from "../hooks";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "tasks", label: "Tasks" },
  { id: "files", label: "Files" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const joined = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" });

function MyTasks() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useMyTasks(page);
  return (
    <Card className="p-4 md:p-5">
      {isPending ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load your tasks" />
      ) : data.items.length === 0 ? (
        <EmptyState title="No tasks assigned to you" />
      ) : (
        <ul className={cn(isFetching && "opacity-80")}>
          {data.items.map((t) => (
            <li key={t.id} className="border-line flex flex-wrap items-center gap-x-4 gap-y-1 border-b py-3 first:pt-0 last:border-b-0">
              <Link href={`/projects/${t.project_id}?tab=tasks`} className="min-w-0 flex-1 hover:underline">
                <span className="block truncate text-sm font-medium">{t.name}</span>
                <span className="text-body block truncate text-xs">{t.project?.name ?? `Project #${t.project_id}`}</span>
              </Link>
              <span className={cn("rounded-full px-1.5 py-1 text-xs font-medium", PRIORITY_STYLES[t.priority])}>{t.priority}</span>
              <span className="text-secondary-700 w-24 text-xs">{t.status}</span>
              <span className="text-secondary-700 w-24 text-xs">{formatDate(t.due_date, "No due date")}</span>
            </li>
          ))}
        </ul>
      )}
      {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} /> : null}
    </Card>
  );
}

export function ProfileView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const tab: TabId = TABS.find((t) => t.id === sp.get("tab"))?.id ?? "overview";
  const { data, isPending, isError, error, refetch } = useProfile();

  if (isPending)
    return (
      <div className="flex flex-col gap-8" aria-busy="true">
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    );
  if (isError)
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load your profile" />
      </Card>
    );

  const { user, stats } = data;
  const statCards = [
    { label: "Completed Tasks", value: stats.completed_tasks, icon: <CheckCircle2 className="text-primary size-9" />, tint: "bg-primary-soft" },
    { label: "Hours Worked", value: stats.hours_worked, icon: <Clock className="text-pink size-9" />, tint: "bg-[#FAECF6]" },
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative shrink-0">
          <Avatar name={user.name} src={user.avatar_url} size={92} className="ring-1 ring-[#B5B5B5]" />
          <Link href="/profile/settings" aria-label="Profile settings" className="bg-primary-soft text-primary hover:bg-primary/20 absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full">
            <Settings className="size-5" />
          </Link>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h1 className="text-ink truncate text-[26px] leading-[38px] font-extrabold tracking-tight sm:text-3xl">{user.name}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-xl font-medium text-[#475569]">{user.job_title ?? user.roles[0]}</span>
            {user.created_at ? (
              <span className="flex items-center gap-2 text-xl font-medium text-[#383838]">
                <CalendarDays className="size-5" aria-hidden />
                Joined {joined.format(new Date(user.created_at))}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex w-full flex-wrap gap-4 lg:w-auto">
          {statCards.map((s) => (
            <Card key={s.label} className="flex min-w-[220px] flex-1 items-center justify-between gap-4 p-4 lg:w-[310px] lg:flex-none">
              <div className="flex h-[86px] flex-col justify-between">
                <span className="text-sm">{s.label}</span>
                <span className="text-[31px] leading-[1.5] font-semibold">{s.value}</span>
              </div>
              <span className={cn("flex size-[72px] shrink-0 items-center justify-center rounded-full", s.tint)} aria-hidden>
                {s.icon}
              </span>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-10">
        <div role="tablist" aria-label="Profile sections" className="flex gap-[30px]">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => router.replace(`${pathname}${t.id === "overview" ? "" : `?tab=${t.id}`}`, { scroll: false })}
              className={cn("-mb-px h-7 pb-4 text-base", tab === t.id ? "border-primary text-primary border-b-[1.5px] font-medium" : "text-muted")}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div role="tabpanel">
          {tab === "overview" ? (
            <div className="flex max-w-[753px] flex-col gap-12">
              <section className="flex flex-col gap-5">
                <h2 className="text-2xl font-medium">About</h2>
                <p className="text-base break-words whitespace-pre-wrap">{user.about?.trim() || "No bio added yet."}</p>
              </section>
              <section className="flex flex-col gap-6">
                <h2 className="text-2xl font-medium">Recent Activities</h2>
                {data.recent_activities.length === 0 ? (
                  <p className="text-body text-sm">No recent activity.</p>
                ) : (
                  <ul className="flex flex-col gap-5">
                    {data.recent_activities.map((a) => (
                      <li key={a.id} className="flex gap-3">
                        <FileText className="size-5 shrink-0" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <p className="text-secondary text-sm break-words">{a.description}</p>
                          <p className="text-secondary-700 text-xs">{formatRelative(a.created_at)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          ) : null}
          {tab === "tasks" ? <MyTasks /> : null}
          {tab === "files" ? <FilesPanelStatic /> : null}
        </div>
      </div>
    </div>
  );
}
