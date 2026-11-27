"use client";

import { ChevronRight, MoreVertical } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage, isApiError } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { FilesPanel } from "@/features/files/components/files-panel";
import { TasksBoard } from "@/features/tasks/components/tasks-board";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { ProgressBar } from "@/shared/ui/progress";
import { Skeleton } from "@/shared/ui/skeleton";
import { ErrorState } from "@/shared/ui/states";
import { useDeleteProject, useProject } from "../hooks";
import { ProjectFormDialog } from "./project-form-dialog";
import { ProjectOverviewTab } from "./project-overview-tab";
import { ProjectStatus } from "./project-status";
import { ProjectTeamsTab } from "./project-teams-tab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "tasks", label: "Tasks" },
  { id: "teams", label: "Teams" },
  { id: "files", label: "Files" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function ProjectDetailView({ id }: { id: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const tab: TabId = TABS.find((t) => t.id === sp.get("tab"))?.id ?? "overview";
  const session = useSession();
  const canManage = can(session.data?.roles, "projects.manage");
  const { data: project, isPending, isError, error, refetch } = useProject(id);
  const remove = useDeleteProject();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function selectTab(next: TabId) {
    router.replace(`${pathname}${next === "overview" ? "" : `?tab=${next}`}`, { scroll: false });
  }

  async function confirmDelete() {
    try {
      await remove.mutateAsync(id);
      toast.success("Project deleted");
      router.replace("/projects");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (isPending)
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-24" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-96" />
      </div>
    );
  if (isError)
    return (
      <Card>
        <ErrorState
          error={error}
          onRetry={() => refetch()}
          title={isApiError(error) && error.isNotFound ? "Project not found" : "Couldn't load this project"}
        />
        <div className="flex justify-center pb-6">
          <Link href="/projects" className="text-primary text-sm font-medium">
            Back to projects
          </Link>
        </div>
      </Card>
    );

  const due = project.due_date_indicator;
  const elapsed = due.total_days ? Math.min(100, Math.max(0, ((due.total_days - (due.days_remaining ?? 0)) / due.total_days) * 100)) : 0;

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/projects" className="text-black/60 hover:text-black">
                  Projects
                </Link>
              </li>
              <ChevronRight className="size-4 text-black/60" aria-hidden />
              <li aria-current="page" className="truncate">
                {project.name}
              </li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-ink min-w-0 text-2xl leading-[1.5] font-semibold break-words sm:text-[31px]">{project.name}</h1>
            <ProjectStatus status={project.status} />
            {canManage ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label="Project actions" className="hover:bg-surface flex size-9 items-center justify-center rounded-full">
                    <MoreVertical className="size-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => setEditing(true)}>Edit project</DropdownMenuItem>
                  <DropdownMenuItem destructive onSelect={() => setDeleting(true)}>
                    Delete project
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
        <Card className="flex w-full flex-col gap-4 rounded-xl p-3 lg:w-[324px]">
          <p className="text-sm text-[#252525]">Due Date</p>
          <div className="flex flex-col gap-2">
            <ProgressBar value={elapsed} height={8} label="Time elapsed" barClassName={cn(due.is_overdue && "bg-danger")} />
            <div className="text-secondary-700 flex items-center justify-between text-xs font-medium">
              <span>{formatDate(due.deadline)}</span>
              <span className={cn(due.is_overdue && "text-danger")}>
                {due.is_overdue ? "Overdue" : due.days_remaining != null ? `${due.days_remaining} days left` : "No deadline"}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div role="tablist" aria-label="Project sections" className="mt-8 mb-8 flex gap-[30px] overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => selectTab(t.id)}
            className={cn("-mb-px h-7 shrink-0 px-0 pb-4 text-base", tab === t.id ? "border-primary text-primary border-b-[1.5px] font-medium" : "text-muted")}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "overview" ? <ProjectOverviewTab project={project} /> : null}
        {tab === "tasks" ? <TasksBoard projectId={id} /> : null}
        {tab === "teams" ? <ProjectTeamsTab projectId={id} canManage={canManage} /> : null}
        {tab === "files" ? <FilesPanel projectId={id} /> : null}
      </div>

      <ProjectFormDialog open={editing} onOpenChange={setEditing} project={{ ...project, start_date: due.start_date, deadline: due.deadline }} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete project?"
        description={<>This permanently deletes <strong>{project.name}</strong> and its tasks, files and messages.</>}
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
