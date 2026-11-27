import { CalendarDays, Download } from "lucide-react";
import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { formatClock, formatDayChip, formatDue, formatRelative } from "@/shared/lib/format";
import { PRIORITY_STYLES } from "@/shared/domain/task";
import { Avatar } from "@/shared/ui/avatar";
import { FileIcon } from "@/shared/ui/file-icon";
import { ProgressBar } from "@/shared/ui/progress";
import { SectionCard } from "@/shared/ui/section-card";
import { EmptyState } from "@/shared/ui/states";
import type { Dashboard } from "../schemas";

const SQUARE_TINTS = ["bg-violet-soft", "bg-teal-soft", "bg-orange-soft", "bg-primary-soft"];

export function ActiveProjectsCard({ items }: { items: Dashboard["active_projects"]["items"] }) {
  return (
    <SectionCard title="Active Projects" viewAllHref="/projects" className="xl:h-[276px]" bodyClassName="flex flex-col gap-4 overflow-y-auto">
      {items.length === 0 ? (
        <EmptyState title="No active projects" />
      ) : (
        items.slice(0, 5).map((p, i) => (
          <Link key={p.id} href={`/projects/${p.id}`} className="border-line hover:bg-canvas/60 flex flex-col gap-2 rounded-xl border p-2 transition-colors">
            <span className="flex items-center gap-2">
              <span className={cn("size-8 shrink-0 rounded-full", SQUARE_TINTS[i % SQUARE_TINTS.length])} aria-hidden />
              <span className="font-rubik text-ink truncate text-sm">{p.name}</span>
            </span>
            <ProgressBar value={p.progress} height={8} label={`${p.name} progress`} />
            <span className="font-rubik text-xs text-black/80">
              {p.tasks_total != null ? `Task: ${p.tasks_completed ?? 0} /${p.tasks_total}` : `Progress: ${Math.round(p.progress)}%`}
            </span>
          </Link>
        ))
      )}
    </SectionCard>
  );
}

export function RecentFilesCard({ items }: { items: Dashboard["recent_files"]["items"] }) {
  return (
    <SectionCard title="Recent Files" viewAllHref="/files" className="xl:h-[276px]" bodyClassName="overflow-y-auto">
      {items.length === 0 ? (
        <EmptyState title="No files yet" />
      ) : (
        <ul className="flex flex-col">
          {items.slice(0, 5).map((f) => (
            <li key={f.id} className="border-line flex items-center gap-3 border-b py-3 first:pt-0 last:border-b-0">
              <FileIcon name={f.name} mime={f.mime_type} />
              <div className="min-w-0 flex-1">
                <p className="text-secondary truncate text-sm">{f.name}</p>
                <p className="text-secondary-700 truncate text-xs">
                  By {f.uploaded_by?.name ?? "Unknown"} • {formatRelative(f.created_at)}
                </p>
              </div>
              <a href={`/api/proxy/files/${f.id}/download`} download aria-label={`Download ${f.name}`} className="text-ink hover:bg-canvas flex size-8 shrink-0 items-center justify-center rounded-full">
                <Download className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function RecentTasksCard({ items }: { items: Dashboard["tasks"]["items"] }) {
  return (
    <SectionCard title="Tasks" viewAllHref="/tasks" className="xl:h-[414px]" bodyClassName="flex flex-col gap-4 overflow-y-auto">
      {items.length === 0 ? (
        <EmptyState title="No tasks yet" />
      ) : (
        items.slice(0, 5).map((t) => (
          <Link key={t.id} href={`/projects/${t.project?.id ?? ""}?tab=tasks`} className="border-line hover:bg-canvas/60 flex flex-col gap-4 rounded-xl border p-3 transition-colors">
            <span className="flex items-center gap-2">
              <span className="text-[#252525] min-w-0 flex-1 truncate text-sm">{t.name}</span>
              <span className={cn("shrink-0 rounded-full px-1.5 py-1 text-xs font-medium", PRIORITY_STYLES[t.priority])}>{t.priority}</span>
            </span>
            <span className="text-secondary-700 flex items-center justify-between gap-2 text-xs font-medium">
              <span>{formatDue(t.due_date)}</span>
              <span>{t.status_label}</span>
            </span>
          </Link>
        ))
      )}
    </SectionCard>
  );
}

export function TeamsCard({ items }: { items: Dashboard["teams"]["items"] }) {
  return (
    <SectionCard title="Teams" viewAllHref="/teams" className="xl:h-[414px]" bodyClassName="overflow-y-auto">
      {items.length === 0 ? (
        <EmptyState title="No teams yet" />
      ) : (
        <ul className="flex flex-col gap-4">
          {items.slice(0, 6).map((t) => (
            <li key={t.id}>
              <Link href={`/teams/${t.id}`} className="hover:bg-canvas/60 flex items-center gap-3 rounded-xl p-1 transition-colors">
                <Avatar name={t.name} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="text-secondary block truncate text-xs font-medium">{t.name}</span>
                  <span className="text-secondary-700 block text-xs">
                    {t.members_count} members · {t.projects_count} projects
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function UpcomingMeetingsCard({ items }: { items: Dashboard["upcoming_meetings"]["items"] }) {
  return (
    <SectionCard title="Up coming meetings" viewAllHref="/meetings" className="xl:h-[414px]" bodyClassName="flex flex-col gap-4 overflow-y-auto">
      {items.length === 0 ? (
        <EmptyState title="No upcoming meetings" />
      ) : (
        items.slice(0, 3).map((m) => {
          const shown = m.participants.slice(0, 3);
          const extra = m.participants.length - shown.length;
          return (
            <Link key={m.id} href={`/meetings/${m.id}`} className="border-line hover:bg-canvas/60 flex flex-col gap-4 rounded-xl border px-2 py-3 transition-colors">
              <span className="flex items-center gap-2">
                <span className="text-ink min-w-0 flex-1 truncate text-sm">{m.title}</span>
                <span className="flex h-7 shrink-0 items-center gap-2 text-xs font-medium text-[#383838]">
                  {formatDayChip(m.date)}
                  <CalendarDays className="size-3" aria-hidden />
                </span>
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className="flex items-center -space-x-1.5">
                  {shown.map((p) => (
                    <Avatar key={p.id} name={p.name} src={p.avatar_url} size={32} className="ring-surface ring-2" />
                  ))}
                  {extra > 0 ? <span className="bg-[#F2F4F7] ring-surface flex size-8 items-center justify-center rounded-full text-[10px] font-extrabold text-[#606C80] ring-2">+{extra}</span> : null}
                </span>
                <span className="text-xs text-black/75">
                  {formatClock(m.start_time)} - {formatClock(m.end_time)}
                </span>
              </span>
            </Link>
          );
        })
      )}
    </SectionCard>
  );
}
