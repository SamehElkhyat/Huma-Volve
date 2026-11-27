"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { FilesPanel } from "@/features/files/components/files-panel";
import { useProjects } from "@/features/projects/hooks";
import { useUsers } from "@/features/users/hooks";
import { PRIORITIES, TASK_STATUSES, type TaskStatus } from "@/shared/domain/task";
import { applyApiErrors } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { SelectField, TextAreaField } from "@/shared/ui/form-fields";
import { useCreateTask, useDeleteTask, useUpdateTask } from "../hooks";
import { taskFormSchema, type Task, type TaskFormValues } from "../schemas";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present = edit mode. */
  task?: Task;
  defaultStatus?: TaskStatus;
  /** Locks the project (used inside a project page). */
  projectId?: number;
}

function TaskForm({ task, defaultStatus, projectId, onDone }: Omit<Props, "open" | "onOpenChange"> & { onDone: () => void }) {
  const session = useSession();
  const roles = session.data?.roles;
  const canEdit = !task || can(roles, "tasks.create");
  const canAssign = can(roles, "tasks.assign");
  const create = useCreateTask();
  const update = useUpdateTask(task?.id ?? 0);
  const remove = useDeleteTask();
  const projects = useProjects({ per_page: 100 });
  const users = useUsers({ per_page: 100 }, canAssign);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { register, handleSubmit, control, setError, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      name: task?.name ?? "",
      description: task?.description ?? "",
      project_id: task?.project_id ?? projectId ?? (undefined as unknown as number),
      priority: task?.priority ?? "Medium",
      status: task?.status ?? defaultStatus ?? "Pending",
      due_date: task?.due_date?.slice(0, 10) ?? "",
      assigned_to: task?.assigned_to ?? null,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (task) {
        await update.mutateAsync({ values, previousAssignee: task.assigned_to });
        toast.success("Task updated");
      } else {
        await create.mutateAsync(values);
        toast.success("Task created");
      }
      onDone();
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  async function onDelete() {
    if (!task) return;
    try {
      await remove.mutateAsync(task.id);
      toast.success("Task deleted");
      setConfirmDelete(false);
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  const pending = create.isPending || update.isPending;
  return (
    <div className="flex flex-col gap-6 pt-2">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <fieldset disabled={!canEdit && !!task} className="contents">
          <Field label="Task name" placeholder="What needs to be done?" error={errors.name?.message} {...register("name")} />
          <TextAreaField label="Description" rows={3} error={errors.description?.message} {...register("description")} />
          {projectId === undefined ? (
            <Controller
              control={control}
              name="project_id"
              render={({ field }) => (
                <SelectField label="Project" error={errors.project_id?.message} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} disabled={!!task}>
                  <option value="">Select a project…</option>
                  {projects.data?.items.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </SelectField>
              )}
            />
          ) : null}
          <div className="grid gap-6 sm:grid-cols-2">
            <SelectField label="Priority" error={errors.priority?.message} {...register("priority")}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </SelectField>
            <SelectField label="Status" error={errors.status?.message} {...register("status")}>
              {TASK_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </SelectField>
            <Field label="Due date" type="date" error={errors.due_date?.message} {...register("due_date")} />
            {canAssign ? (
              <Controller
                control={control}
                name="assigned_to"
                render={({ field }) => (
                  <SelectField label="Assignee" error={errors.assigned_to?.message} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}>
                    <option value="">Unassigned</option>
                    {task?.assignee && !users.data?.items.some((u) => u.id === task.assignee?.id) ? <option value={task.assignee.id}>{task.assignee.name}</option> : null}
                    {users.data?.items.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </SelectField>
                )}
              />
            ) : null}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {task && can(roles, "tasks.create") ? (
            <Button variant="ghost" onClick={() => setConfirmDelete(true)} leftIcon={<Trash2 className="size-4" />} className="text-danger">
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onDone} disabled={pending}>
              {canEdit || !task ? "Cancel" : "Close"}
            </Button>
            {canEdit || !task ? (
              <Button type="submit" loading={pending}>
                {task ? "Save changes" : "Create task"}
              </Button>
            ) : null}
          </div>
        </div>
      </form>

      {task ? (
        <section aria-labelledby="task-files" className="border-line border-t pt-5">
          <h3 id="task-files" className="text-heading mb-4 text-base font-medium">
            Attachments
          </h3>
          <FilesPanel taskId={task.id} />
        </section>
      ) : null}
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Delete task?" description={<><strong>{task?.name}</strong> will be permanently removed.</>} loading={remove.isPending} onConfirm={onDelete} />
    </div>
  );
}

export function TaskFormDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={rest.task ? "Task details" : "Create task"} className="sm:max-w-[680px]">
        {open ? <TaskForm {...rest} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
