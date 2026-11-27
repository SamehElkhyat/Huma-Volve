"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { PRIORITIES } from "@/shared/domain/task";
import { applyApiErrors } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { SelectField, TextAreaField } from "@/shared/ui/form-fields";
import { useTeams } from "@/features/teams/hooks";
import { useCreateProject, useUpdateProject } from "../hooks";
import { PROJECT_STATUSES, projectFormSchema, type ProjectFormValues } from "../schemas";

export interface EditableProject {
  id: number;
  name: string;
  description?: string | null;
  start_date?: string | null;
  deadline?: string | null;
  status: string;
  priority: ProjectFormValues["priority"];
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present = edit mode. */
  project?: EditableProject;
  onSaved?: (id: number) => void;
}

const FORM_ID = "project-form";

function ProjectForm({ project, onDone, onSaved }: { project?: EditableProject; onDone: () => void; onSaved?: (id: number) => void }) {
  const create = useCreateProject();
  const update = useUpdateProject(project?.id ?? 0);
  const teams = useTeams({ per_page: 100 });
  const { register, handleSubmit, control, setError, formState: { errors } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
      start_date: project?.start_date?.slice(0, 10) ?? "",
      deadline: project?.deadline?.slice(0, 10) ?? "",
      priority: project?.priority ?? "Medium",
      status: project?.status ?? "Pending",
      teams: [],
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (project) {
        await update.mutateAsync(values);
        toast.success("Project updated");
        onSaved?.(project.id);
      } else {
        const res = await create.mutateAsync(values);
        toast.success("Project created");
        onSaved?.(res.data.id);
      }
      onDone();
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  const statuses = project && !PROJECT_STATUSES.includes(project.status as (typeof PROJECT_STATUSES)[number]) ? [project.status, ...PROJECT_STATUSES] : PROJECT_STATUSES;
  const pending = create.isPending || update.isPending;

  return (
    <form id={FORM_ID} onSubmit={onSubmit} noValidate className="flex flex-col gap-6 pt-2">
      <Field label="Project name" placeholder="e.g. Alpha" error={errors.name?.message} {...register("name")} />
      <TextAreaField label="Description" placeholder="What is this project about?" error={errors.description?.message} {...register("description")} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Start date" type="date" error={errors.start_date?.message} {...register("start_date")} />
        <Field label="Deadline" type="date" error={errors.deadline?.message} {...register("deadline")} />
        <SelectField label="Priority" error={errors.priority?.message} {...register("priority")}>
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </SelectField>
        <SelectField label="Status" error={errors.status?.message} {...register("status")}>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectField>
      </div>
      {!project ? (
        <Controller
          control={control}
          name="teams"
          render={({ field }) => (
            <fieldset className="border-outline rounded-field border p-4">
              <legend className="text-body px-1 text-xs">Assign teams</legend>
              {teams.isPending ? (
                <p className="text-body text-sm">Loading teams…</p>
              ) : teams.isError ? (
                <p className="text-danger text-sm">{errorMessage(teams.error)}</p>
              ) : teams.data.items.length === 0 ? (
                <p className="text-body text-sm">No teams exist yet.</p>
              ) : (
                <div className="grid max-h-40 gap-2 overflow-y-auto sm:grid-cols-2">
                  {teams.data.items.map((t) => (
                    <label key={t.id} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="accent-primary size-4"
                        checked={field.value.includes(t.id)}
                        onChange={(e) => field.onChange(e.target.checked ? [...field.value, t.id] : field.value.filter((id) => id !== t.id))}
                      />
                      {t.name}
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          )}
        />
      ) : null}
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onDone} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {project ? "Save changes" : "Create project"}
        </Button>
      </div>
    </form>
  );
}

export function ProjectFormDialog({ open, onOpenChange, project, onSaved }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={project ? "Edit project" : "Add project"} className="sm:max-w-[640px]">
        {/* Remounted per open so the form always starts from the current project values. */}
        {open ? <ProjectForm project={project} onDone={() => onOpenChange(false)} onSaved={onSaved} /> : null}
      </DialogContent>
    </Dialog>
  );
}
