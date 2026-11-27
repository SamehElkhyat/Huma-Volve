"use client";

import { FileText, MoreVertical, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { PRIORITY_TEXT } from "@/shared/domain/task";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format";
import { PageHeader } from "@/shared/layout/page-header";
import { AvatarStack } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Pagination } from "@/shared/ui/pagination";
import { Select } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useDeleteProject, useProjects } from "../hooks";
import { PROJECT_STATUSES, type ProjectListItem } from "../schemas";
import { ProjectFormDialog } from "./project-form-dialog";
import { ProjectStatus } from "./project-status";

const TINTS = ["bg-violet-soft", "bg-teal-soft", "bg-orange-soft", "bg-primary-soft"];
const GRID = "md:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_1fr_1.2fr_0.8fr_40px]";

function useListParams() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const get = (k: string) => sp.get(k) ?? "";
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in patch)) next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  return { get, set };
}

function RowMenu({ project, canManage, onEdit, onDelete }: { project: ProjectListItem; canManage: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`Actions for ${project.name}`} className="hover:bg-canvas text-ink flex size-8 items-center justify-center rounded-full">
          <MoreVertical className="size-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem asChild>
          <Link href={`/projects/${project.id}`}>Open</Link>
        </DropdownMenuItem>
        {canManage ? (
          <>
            <DropdownMenuItem onSelect={onEdit}>Edit</DropdownMenuItem>
            <DropdownMenuItem destructive onSelect={onDelete}>
              Delete
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProjectRow({ project, index, canManage, onEdit, onDelete }: { project: ProjectListItem; index: number; canManage: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <li className={cn("border-line bg-surface grid items-center gap-x-2 gap-y-3 border-b px-0 py-1 last:border-b-0", "grid-cols-[1fr_auto]", "md:gap-0 md:bg-transparent md:py-1", GRID)}>
      <Link href={`/projects/${project.id}`} className="col-span-1 flex min-w-0 items-center gap-2 p-2.5 md:col-span-1">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium", TINTS[index % TINTS.length])} aria-hidden>
          {project.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-sm">{project.name}</span>
      </Link>
      <div className="md:order-last">
        <RowMenu project={project} canManage={canManage} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <dl className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-2 px-2.5 pb-2 text-sm md:contents">
        <div className="md:p-2.5"><dt className="text-body text-xs md:hidden">Start Date</dt><dd>{formatDate(project.start_date)}</dd></div>
        <div className="md:p-2.5"><dt className="text-body text-xs md:hidden">Deadline</dt><dd>{formatDate(project.deadline)}</dd></div>
        <div className="md:p-2.5"><dt className="text-body text-xs md:hidden">Status</dt><dd><ProjectStatus status={project.status} /></dd></div>
        <div className="md:p-2.5">
          <dt className="text-body text-xs md:hidden">Files</dt>
          <dd className="flex items-center gap-2">
            <FileText className="size-5" aria-hidden />
            {project.files_count} Files
          </dd>
        </div>
        <div className="md:p-2.5">
          <dt className="text-body text-xs md:hidden">Teams</dt>
          <dd>{project.teams.length ? <AvatarStack users={project.teams.map((t) => ({ id: t.id, name: t.name }))} size={24} /> : <span className="text-body">—</span>}</dd>
        </div>
        <div className="md:p-2.5"><dt className="text-body text-xs md:hidden">Priority</dt><dd className={PRIORITY_TEXT[project.priority]}>{project.priority}</dd></div>
      </dl>
    </li>
  );
}

export function ProjectsListView() {
  const { get, set } = useListParams();
  const session = useSession();
  const canManage = can(session.data?.roles, "projects.manage");
  const search = get("search");
  const [searchText, setSearchText] = useState(search);
  const [urlSearch, setUrlSearch] = useState(search);
  const status = get("status");
  const sort = get("sort") === "oldest" ? "oldest" : "newest";
  const page = Number(get("page")) || 1;

  // Keep the input in sync when the navbar search (or back/forward) changes the URL (derive during render).
  if (search !== urlSearch) {
    setUrlSearch(search);
    setSearchText(search);
  }
  useEffect(() => {
    if (searchText === search) return;
    const t = setTimeout(() => set({ search: searchText.trim() || null }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `set` is recreated each render; only text/URL changes matter
  }, [searchText, search]);

  const { data, isPending, isError, error, refetch, isFetching } = useProjects({ page, search: search || undefined, status: status || undefined, sort });
  const remove = useDeleteProject();
  const [editing, setEditing] = useState<ProjectListItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ProjectListItem | null>(null);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Project deleted");
      setDeleting(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  const filtered = !!(search || status);

  return (
    <>
      <PageHeader
        title="All Projects"
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)} rightIcon={<Plus className="size-4" />} className="py-3 pr-3 pl-5">
              Add Project
            </Button>
          ) : null
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3 sm:gap-[34px]">
        <label className="border-line bg-surface flex h-10 w-full items-center gap-1 rounded-full border py-1 pr-1 pl-4 sm:w-[326px] focus-within:ring-1 focus-within:ring-primary">
          <Search className="size-5 shrink-0" aria-hidden />
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} type="search" placeholder="Search" aria-label="Search projects" className="font-rubik min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="flex flex-1 flex-wrap justify-end gap-4">
          <Select aria-label="Filter by status" value={status} onChange={(e) => set({ status: e.target.value || null })}>
            <option value="">All Projects</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
          <Select aria-label="Sort" value={sort} onChange={(e) => set({ sort: e.target.value === "oldest" ? "oldest" : null })}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </Select>
        </div>
      </div>

      <Card className={cn("p-4 md:p-5", isFetching && !isPending && "opacity-80 transition-opacity")}>
        <div role="row" className={cn("border-secondary-100 text-ink hidden border-b pt-1 pb-2 text-lg font-medium md:grid", GRID)}>
          {["Project Name", "Start Date", "Deadline", "Status", "Files", "Teams", "Priority", ""].map((h) => (
            <span key={h || "actions"} className="p-2.5" role="columnheader">
              {h}
            </span>
          ))}
        </div>
        {isPending ? (
          <div className="space-y-3 py-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load projects" />
        ) : data.items.length === 0 ? (
          <EmptyState
            title={filtered ? "No projects match your filters" : "No projects yet"}
            description={filtered ? "Try a different search or status." : canManage ? "Create your first project to get started." : "You have not been added to any project yet."}
            action={
              filtered ? (
                <Button variant="outline" size="sm" onClick={() => set({ search: null, status: null })}>
                  Clear filters
                </Button>
              ) : canManage ? (
                <Button size="sm" onClick={() => setCreating(true)}>
                  Add Project
                </Button>
              ) : null
            }
          />
        ) : (
          <ul>
            {data.items.map((p, i) => (
              <ProjectRow key={p.id} project={p} index={i} canManage={canManage} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
            ))}
          </ul>
        )}
        {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={(p) => set({ page: p > 1 ? String(p) : null })} /> : null}
      </Card>

      <ProjectFormDialog open={creating} onOpenChange={setCreating} />
      <ProjectFormDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} project={editing ?? undefined} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete project?"
        description={<>This permanently deletes <strong>{deleting?.name}</strong> and its tasks, files and messages.</>}
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
