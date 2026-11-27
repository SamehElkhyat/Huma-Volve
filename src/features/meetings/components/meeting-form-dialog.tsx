"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { useProjects } from "@/features/projects/hooks";
import { useUsers } from "@/features/users/hooks";
import { applyApiErrors } from "@/shared/lib/forms";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { SelectField, TextAreaField } from "@/shared/ui/form-fields";
import { useCreateMeeting, useUpdateMeeting } from "../hooks";
import { meetingFormSchema, type Meeting, type MeetingFormValues } from "../schemas";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present = edit / reschedule. */
  meeting?: Meeting;
  defaultDate?: string;
  onSaved?: (id: number) => void;
}

function MeetingForm({ meeting, defaultDate, onDone, onSaved }: Omit<Props, "open" | "onOpenChange"> & { onDone: () => void }) {
  const create = useCreateMeeting();
  const update = useUpdateMeeting(meeting?.id ?? 0);
  const projects = useProjects({ per_page: 100 });
  const users = useUsers({ per_page: 100 });
  const [filter, setFilter] = useState("");
  const { register, handleSubmit, control, setError, formState: { errors } } = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingFormSchema),
    defaultValues: {
      title: meeting?.title ?? "",
      description: meeting?.description ?? "",
      project_id: meeting?.project_id ?? (undefined as unknown as number),
      meeting_date: meeting?.meeting_date.slice(0, 10) ?? defaultDate ?? "",
      start_time: meeting?.start_time.slice(0, 5) ?? "10:00",
      end_time: meeting?.end_time.slice(0, 5) ?? "11:00",
      meeting_link: meeting?.meeting_link ?? "",
      participants: meeting?.participants.map((p) => p.id) ?? [],
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (meeting) {
        await update.mutateAsync(values);
        toast.success("Meeting updated");
        onSaved?.(meeting.id);
      } else {
        const res = await create.mutateAsync(values);
        toast.success("Meeting scheduled");
        onSaved?.(res.data.id);
      }
      onDone();
    } catch (e) {
      if (!applyApiErrors(e, setError, { "participants.0": "participants" })) toast.error(errorMessage(e));
    }
  });

  const pending = create.isPending || update.isPending;
  const people = (users.data?.items ?? []).filter((u) => u.name.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 pt-2">
      <Field label="Title" placeholder="e.g. Sprint review" error={errors.title?.message} {...register("title")} />
      <Controller
        control={control}
        name="project_id"
        render={({ field }) => (
          <SelectField label="Project" error={errors.project_id?.message} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} disabled={!!meeting}>
            <option value="">Select a project…</option>
            {projects.data?.items.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        )}
      />
      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Date" type="date" error={errors.meeting_date?.message} {...register("meeting_date")} />
        <Field label="Starts" type="time" error={errors.start_time?.message} {...register("start_time")} />
        <Field label="Ends" type="time" error={errors.end_time?.message} {...register("end_time")} />
      </div>
      <Field label="Meeting link" type="url" placeholder="https://meet.google.com/..." error={errors.meeting_link?.message} {...register("meeting_link")} />
      <TextAreaField label="Description" rows={3} error={errors.description?.message} {...register("description")} />
      <Controller
        control={control}
        name="participants"
        render={({ field }) => (
          <fieldset className="border-outline rounded-field border p-4">
            <legend className="text-body px-1 text-xs">Participants ({field.value.length})</legend>
            <input value={filter} onChange={(e) => setFilter(e.target.value)} type="search" placeholder="Filter people" aria-label="Filter people" className="bg-canvas mb-3 h-9 w-full rounded-full px-4 text-sm outline-none focus:ring-1 focus:ring-primary" />
            {users.isPending ? (
              <p className="text-body text-sm">Loading people…</p>
            ) : users.isError ? (
              <p className="text-danger text-sm">{errorMessage(users.error)}</p>
            ) : (
              <ul className="grid max-h-44 gap-1 overflow-y-auto sm:grid-cols-2">
                {people.map((u) => (
                  <li key={u.id}>
                    <label className="hover:bg-canvas flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-sm">
                      <input type="checkbox" className="accent-primary size-4" checked={field.value.includes(u.id)} onChange={(e) => field.onChange(e.target.checked ? [...field.value, u.id] : field.value.filter((id) => id !== u.id))} />
                      <Avatar name={u.name} src={u.avatar_url} size={24} />
                      <span className="truncate">{u.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            {errors.participants ? <p role="alert" className="text-danger mt-2 text-xs">{String(errors.participants.message ?? "Invalid participants")}</p> : null}
          </fieldset>
        )}
      />
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onDone} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {meeting ? "Save changes" : "Schedule meeting"}
        </Button>
      </div>
    </form>
  );
}

export function MeetingFormDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={rest.meeting ? "Reschedule / edit meeting" : "Add meeting"} className="sm:max-w-[680px]">
        {open ? <MeetingForm {...rest} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
