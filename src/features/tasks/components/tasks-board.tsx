"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CalendarDays, MoreHorizontal, Paperclip, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { useProjects } from "@/features/projects/hooks";
import { PRIORITY_STYLES, TASK_STATUSES, type TaskStatus } from "@/shared/domain/task";
import { cn } from "@/shared/lib/cn";
import { formatDue } from "@/shared/lib/format";
import { PageHeader } from "@/shared/layout/page-header";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Select } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";
import { ErrorState } from "@/shared/ui/states";
import { useBoard, useMoveTask } from "../hooks";
import type { Column, Task } from "../schemas";
import { TaskFormDialog } from "./task-form-dialog";

const COLUMN_STYLE: Record<TaskStatus, { header: string; label: string }> = {
  Pending: { header: "bg-[#F9FAFB]", label: "To-do" },
  "In Progress": { header: "bg-primary-soft", label: "In Progress" },
  "In Review": { header: "bg-[#FAECF6]", label: "In Review" },
  Completed: { header: "bg-success-soft", label: "Completed Tasks" },
};

const PAGE = 25;

function TaskCardBody({ task, onMove, onOpen, dragging }: { task: Task; onMove?: (s: TaskStatus) => void; onOpen?: () => void; dragging?: boolean }) {
  return (
    <div className={cn("bg-canvas border-line flex min-h-[167px] flex-col justify-between gap-3 rounded-2xl border p-4", dragging && "shadow-xl ring-2 ring-primary/40")}>
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onOpen}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-ink min-w-0 flex-1 text-left text-sm font-medium break-words hover:underline"
          >
            {task.name}
          </button>
          {onMove ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label={`Move or open ${task.name}`} onPointerDown={(e) => e.stopPropagation()} className="text-ink hover:bg-surface -mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full">
                  <MoreHorizontal className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={onOpen}>Open details</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Move to</DropdownMenuLabel>
                {TASK_STATUSES.filter((s) => s !== task.status).map((s) => (
                  <DropdownMenuItem key={s} onSelect={() => onMove(s)}>
                    {COLUMN_STYLE[s].label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
        {task.description ? <p className="text-secondary-700 line-clamp-2 text-xs">{task.description}</p> : null}
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full px-1.5 py-1 text-xs font-medium", PRIORITY_STYLES[task.priority])}>{task.priority}</span>
          {task.project ? <span className="text-secondary-700 max-w-[140px] truncate text-xs">{task.project.name}</span> : null}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-secondary-700 flex items-center gap-1 text-xs font-medium">
          <CalendarDays className="size-3.5" aria-hidden />
          {formatDue(task.due_date)}
        </span>
        <span className="flex items-center gap-2">
          {task.attachments_count > 0 ? (
            <span className="text-secondary-700 flex items-center gap-0.5 text-xs" title={`${task.attachments_count} attachments`}>
              <Paperclip className="size-3.5" aria-hidden />
              {task.attachments_count}
            </span>
          ) : null}
          {task.assignee ? <Avatar name={task.assignee.name} src={task.assignee.avatar_url} size={28} /> : <span className="text-body text-xs">Unassigned</span>}
        </span>
      </div>
    </div>
  );
}

function DraggableCard({ task, onMove, onOpen }: { task: Task; onMove: (s: TaskStatus) => void; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id, data: { task } });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className={cn("cursor-grab touch-manipulation outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl", isDragging && "opacity-40")} aria-roledescription="draggable task" aria-label={`${task.name}, ${task.status}`}>
      <TaskCardBody task={task} onMove={onMove} onOpen={onOpen} />
    </div>
  );
}

function BoardColumn({ column, canCreate, onAdd, onMove, onOpen, onMore, hasMore }: { column: Column; canCreate: boolean; onAdd: () => void; onMove: (t: Task, s: TaskStatus) => void; onOpen: (t: Task) => void; onMore?: () => void; hasMore: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.status });
  const style = COLUMN_STYLE[column.status];
  return (
    <section aria-label={style.label} className={cn("border-secondary-50 bg-surface flex w-[290px] shrink-0 snap-start flex-col rounded-2xl border pb-5 md:w-auto md:min-w-0 md:flex-1", isOver && "ring-primary/50 ring-2")}>
      <header className={cn("flex items-center justify-between gap-2 rounded-t-2xl p-5", style.header)}>
        <h2 className="flex items-center gap-1 text-[11.6px] font-bold text-[#252525]">
          <span className="size-[5px] rounded-full bg-[#6837A4]" aria-hidden />
          {style.label}
          <span className="text-secondary-700 ml-1 font-normal">({column.total})</span>
        </h2>
      </header>
      <div ref={setNodeRef} className="flex min-h-24 flex-1 flex-col gap-[18px] px-5 pt-[18px]">
        {canCreate ? (
          <button type="button" onClick={onAdd} className="border-primary text-primary hover:bg-primary-soft flex items-center justify-center gap-2 rounded-full border border-dashed bg-white py-3 pr-3 pl-5 text-sm font-medium transition-colors">
            Add Task <Plus className="size-4" />
          </button>
        ) : null}
        {column.tasks.length === 0 ? <p className="text-body py-4 text-center text-xs">No tasks</p> : null}
        {column.tasks.map((t) => (
          <DraggableCard key={t.id} task={t} onMove={(s) => onMove(t, s)} onOpen={() => onOpen(t)} />
        ))}
        {hasMore ? (
          <Button variant="outline" size="sm" onClick={onMore}>
            Show more
          </Button>
        ) : null}
      </div>
    </section>
  );
}

interface TasksBoardProps {
  /** Locks the board to one project (project tab). Omit for the workspace Tasks page. */
  projectId?: number;
  /** Renders the page title ("Tasks") above the toolbar. */
  withHeader?: boolean;
}

export function TasksBoard({ projectId, withHeader }: TasksBoardProps) {
  const session = useSession();
  const me = session.data;
  const canCreate = can(me?.roles, "tasks.create");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [project, setProject] = useState<number | undefined>(undefined);
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [limit, setLimit] = useState(PAGE);
  const effectiveProject = projectId ?? project;
  const projects = useProjects({ per_page: 100 }, projectId === undefined);
  const board = useBoard({ projectId: effectiveProject, search: term, assignedTo: scope === "mine" ? me?.id : undefined, limit });
  const move = useMoveTask();

  // Optimistic overrides: id -> status, removed once the server answers.
  const [overrides, setOverrides] = useState<Record<number, TaskStatus>>({});
  const [active, setActive] = useState<Task | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState<TaskStatus | null>(null);

  const columns = useMemo<Column[]>(() => {
    const all = board.columns.flatMap((c) => c.tasks);
    return board.columns.map((c) => {
      const tasks = all.filter((t) => (overrides[t.id] ?? t.status) === c.status).map((t) => (overrides[t.id] ? { ...t, status: overrides[t.id] } : t));
      const shifted = tasks.length - c.tasks.length;
      return { ...c, tasks, total: Math.max(0, c.total + shifted) };
    });
  }, [board.columns, overrides]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  async function moveTask(task: Task, status: TaskStatus) {
    if ((overrides[task.id] ?? task.status) === status) return;
    setOverrides((o) => ({ ...o, [task.id]: status }));
    try {
      await move.mutateAsync({ id: task.id, status });
      toast.success(`Moved to ${COLUMN_STYLE[status].label}`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setOverrides((o) => {
        const { [task.id]: _drop, ...rest } = o;
        void _drop;
        return rest;
      });
    }
  }

  function onDragStart(e: DragStartEvent) {
    setActive((e.active.data.current?.task as Task | undefined) ?? null);
  }
  function onDragEnd(e: DragEndEvent) {
    setActive(null);
    const task = e.active.data.current?.task as Task | undefined;
    const target = e.over?.id as TaskStatus | undefined;
    if (task && target && TASK_STATUSES.includes(target)) void moveTask(task, target);
  }

  const toolbar = (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(search.trim());
          }}
          className="bg-secondary-50 flex h-10 w-full items-center gap-1 rounded-full py-1 pr-1 pl-4 sm:w-[326px] focus-within:ring-1 focus-within:ring-primary"
        >
          <Search className="size-5 shrink-0" aria-hidden />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value) setTerm("");
            }}
            type="search"
            placeholder="Search"
            aria-label="Search tasks"
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
          />
        </form>
        {projectId === undefined ? (
          <Select aria-label="Project" value={project ?? ""} onChange={(e) => setProject(e.target.value ? Number(e.target.value) : undefined)}>
            <option value="">All projects</option>
            {projects.data?.items.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        ) : null}
        <Select aria-label="Task scope" value={scope} onChange={(e) => setScope(e.target.value === "mine" ? "mine" : "all")}>
          <option value="all">All tasks</option>
          <option value="mine">My Task</option>
        </Select>
      </div>
      {canCreate ? (
        <Button onClick={() => setCreating("Pending")} rightIcon={<Plus className="size-4" />} className="py-3 pr-3 pl-5">
          Create Task
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      {withHeader ? <PageHeader title="Tasks" className="mb-4" /> : null}
      {toolbar}
      {board.isPending ? (
        <div className="grid gap-4 md:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : board.error ? (
        <ErrorState error={board.error} onRetry={board.refetch} title="Couldn't load tasks" />
      ) : (
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}>
          <div className={cn("-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:snap-none md:gap-6 md:overflow-visible md:px-0 xl:gap-8", board.isFetching && "opacity-90")}>
            {columns.map((c) => (
              <BoardColumn
                key={c.status}
                column={c}
                canCreate={canCreate}
                onAdd={() => setCreating(c.status)}
                onMove={moveTask}
                onOpen={setEditing}
                hasMore={effectiveProject === undefined && c.total > c.tasks.length}
                onMore={() => setLimit((l) => l + PAGE)}
              />
            ))}
          </div>
          <DragOverlay>{active ? <TaskCardBody task={active} dragging /> : null}</DragOverlay>
        </DndContext>
      )}

      <TaskFormDialog open={creating !== null} onOpenChange={(o) => !o && setCreating(null)} defaultStatus={creating ?? undefined} projectId={effectiveProject} />
      <TaskFormDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} task={editing ?? undefined} />
    </>
  );
}
