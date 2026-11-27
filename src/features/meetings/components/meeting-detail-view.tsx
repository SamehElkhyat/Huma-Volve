"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, ChevronRight, Clock, ExternalLink, ListTodo, MoreVertical, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage, isApiError } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { PRIORITIES } from "@/shared/domain/task";
import { cn } from "@/shared/lib/cn";
import { applyApiErrors } from "@/shared/lib/forms";
import { formatClock, formatLongDate } from "@/shared/lib/format";
import { Avatar, AvatarStack } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { SelectField, TextAreaField } from "@/shared/ui/form-fields";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useCreateTasksFromSummary, useDeleteMeeting, useGenerateSummary, useMeeting, useSetAttendance, useUpdateSummary } from "../hooks";
import { convertFormSchema, MEETING_STATUS_STYLE, summaryFormSchema, type ConvertFormValues, type Meeting, type MeetingSummary, type SummaryFormValues } from "../schemas";
import { MeetingFormDialog } from "./meeting-form-dialog";

function Bullets({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-ink text-xl font-medium">{title}</h4>
      <ul className="flex flex-col gap-3">
        {items.map((t, i) => (
          <li key={i} className="text-ink flex gap-2 text-base">
            <span aria-hidden>•</span>
            <span className="min-w-0 break-words">{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EditSummaryDialog({ meeting, summary, open, onOpenChange }: { meeting: Meeting; summary: MeetingSummary; open: boolean; onOpenChange: (o: boolean) => void }) {
  const update = useUpdateSummary(meeting.id);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<SummaryFormValues>({
    resolver: zodResolver(summaryFormSchema),
    defaultValues: { summary: summary.summary ?? "", decisions: summary.decisions_made.join("\n") },
  });
  const onSubmit = handleSubmit(async (v) => {
    try {
      await update.mutateAsync(v);
      toast.success("Summary updated");
      onOpenChange(false);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Edit summary" className="sm:max-w-[640px]">
        {open ? (
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 pt-2">
            <TextAreaField label="Summary" rows={6} error={errors.summary?.message} {...register("summary")} />
            <TextAreaField label="Decisions (one per line)" rows={4} error={errors.decisions?.message} {...register("decisions")} />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={update.isPending}>
                Cancel
              </Button>
              <Button type="submit" loading={update.isPending}>
                Save summary
              </Button>
            </div>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ConvertDialog({ meeting, open, onOpenChange }: { meeting: Meeting; open: boolean; onOpenChange: (o: boolean) => void }) {
  const convert = useCreateTasksFromSummary(meeting.id);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ConvertFormValues>({
    resolver: zodResolver(convertFormSchema),
    defaultValues: { default_priority: "Medium", default_due_date: "" },
  });
  const onSubmit = handleSubmit(async (v) => {
    try {
      const res = await convert.mutateAsync(v);
      toast.success(res.message ?? "Action items converted to tasks");
      onOpenChange(false);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Convert action items to tasks" description={`Tasks are created in ${meeting.project?.name ?? "the project"} using these defaults.`}>
        {open ? (
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 pt-2">
            <SelectField label="Default priority" error={errors.default_priority?.message} {...register("default_priority")}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </SelectField>
            <Field label="Default due date" type="date" error={errors.default_due_date?.message} {...register("default_due_date")} />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={convert.isPending}>
                Cancel
              </Button>
              <Button type="submit" loading={convert.isPending} leftIcon={<ListTodo className="size-4" />}>
                Create tasks
              </Button>
            </div>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function SummaryPanel({ meeting, canManage }: { meeting: Meeting; canManage: boolean }) {
  const s = meeting.summary;
  const generate = useGenerateSummary(meeting.id);
  const [editing, setEditing] = useState(false);
  const [converting, setConverting] = useState(false);

  async function regenerate() {
    try {
      await generate.mutateAsync(undefined);
      toast.success("AI summary generated");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (!s)
    return (
      <EmptyState
        icon={<Sparkles />}
        title="No summary yet"
        description={canManage ? "Generate an AI summary from the meeting details, or paste a transcript on the right first." : "A summary will appear here once the organiser generates it."}
        action={
          canManage ? (
            <Button onClick={regenerate} loading={generate.isPending} leftIcon={<Sparkles className="size-4" />}>
              Generate AI summary
            </Button>
          ) : null
        }
      />
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-ink flex items-center gap-2 text-2xl font-medium">
          {s.generated_by_ai ? "AI Generated Summary" : "Summary"}
          {s.generated_by_ai ? <Sparkles className="text-primary size-5" aria-hidden /> : null}
        </h3>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button size="sm" variant="outline" onClick={regenerate} loading={generate.isPending}>
              Regenerate
            </Button>
            <Button size="sm" onClick={() => setConverting(true)} leftIcon={<ListTodo className="size-4" />} disabled={s.action_items.length === 0}>
              Convert to tasks
            </Button>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-3">
        <h4 className="text-ink text-xl font-medium">Key Points</h4>
        <p className="text-ink text-base break-words whitespace-pre-wrap">{s.summary || "—"}</p>
      </div>
      <Bullets title="Decisions made" items={s.decisions_made} />
      <Bullets title="Action items" items={s.action_items.map((a) => [a.title, a.assignee ? `→ ${a.assignee}` : "", a.priority ? `(${a.priority})` : ""].filter(Boolean).join(" "))} />
      <Bullets title="Assigned tasks" items={s.assigned_tasks} />
      <Bullets title="Next steps" items={s.next_steps} />
      <Bullets title="Risks" items={s.risks} />
      {canManage ? <EditSummaryDialog key={s.updated_at ?? s.id} meeting={meeting} summary={s} open={editing} onOpenChange={setEditing} /> : null}
      {canManage ? <ConvertDialog meeting={meeting} open={converting} onOpenChange={setConverting} /> : null}
    </div>
  );
}

function TranscriptPanel({ meeting, canManage }: { meeting: Meeting; canManage: boolean }) {
  const generate = useGenerateSummary(meeting.id);
  const attendance = useSetAttendance(meeting.id);
  const [text, setText] = useState("");
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const attended = (id: number, current: boolean | null | undefined) => marks[id] ?? !!current;
  const dirty = Object.keys(marks).length > 0;

  async function run() {
    try {
      await generate.mutateAsync(text.trim() || undefined);
      toast.success("AI summary generated");
      setText("");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  async function saveAttendance() {
    try {
      await attendance.mutateAsync(meeting.participants.map((p) => ({ user_id: p.id, attended: attended(p.id, p.attended) })));
      toast.success("Attendance saved");
      setMarks({});
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {canManage ? (
        <Card className="flex flex-col gap-4 p-4">
          <CardTitle className="text-2xl">Meeting Transcript</CardTitle>
          <TextAreaField label="Paste notes or a transcript" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional. Leave empty to summarise from the meeting details." />
          <Button onClick={run} loading={generate.isPending} leftIcon={<Sparkles className="size-4" />} className="self-end">
            Generate AI summary
          </Button>
        </Card>
      ) : null}
      <Card className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-2xl">Participants</CardTitle>
          <span className="text-body text-sm">{meeting.participants.length}</span>
        </div>
        {meeting.participants.length === 0 ? (
          <EmptyState title="No participants invited" />
        ) : (
          <ul className="flex flex-col gap-2">
            {meeting.participants.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <Avatar name={p.name} src={p.avatar_url} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{p.name}</span>
                  {p.job_title ? <span className="text-body block truncate text-xs">{p.job_title}</span> : null}
                </span>
                {canManage ? (
                  <label className="flex cursor-pointer items-center gap-2 text-xs">
                    <input type="checkbox" className="accent-primary size-4" checked={attended(p.id, p.attended)} onChange={(e) => setMarks((m) => ({ ...m, [p.id]: e.target.checked }))} />
                    Attended
                  </label>
                ) : (
                  <span className={cn("rounded-full px-2 py-0.5 text-xs", p.attended ? "bg-success-soft text-success" : "bg-canvas text-body")}>{p.attended ? "Attended" : "—"}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {canManage && meeting.participants.length > 0 ? (
          <Button size="sm" variant="outline" className="self-end" disabled={!dirty} loading={attendance.isPending} onClick={saveAttendance}>
            Save attendance
          </Button>
        ) : null}
      </Card>
    </div>
  );
}

export function MeetingDetailView({ id }: { id: number }) {
  const router = useRouter();
  const session = useSession();
  const canManage = can(session.data?.roles, "meetings.manage");
  const { data: m, isPending, isError, error, refetch } = useMeeting(id);
  const remove = useDeleteMeeting();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState<"summary" | "note">("summary");

  if (isPending)
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,751fr)_minmax(0,530fr)]" aria-busy="true">
        <Skeleton className="h-[700px]" />
        <Skeleton className="h-[700px]" />
      </div>
    );
  if (isError)
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title={isApiError(error) && error.isNotFound ? "Meeting not found" : "Couldn't load this meeting"} />
        <div className="flex justify-center pb-6">
          <Link href="/meetings" className="text-primary text-sm font-medium">
            Back to meetings
          </Link>
        </div>
      </Card>
    );

  async function confirmDelete() {
    try {
      await remove.mutateAsync(id);
      toast.success("Meeting deleted");
      router.replace("/meetings");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,751fr)_minmax(0,530fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-4">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium">
              <Link href="/meetings" className="text-black/60 hover:text-black">
                Meetings
              </Link>
              <ChevronRight className="size-4 text-black/60" aria-hidden />
              <span className="truncate" aria-current="page">
                {m.title}
              </span>
            </nav>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-ink min-w-0 text-2xl leading-[1.5] font-semibold break-words sm:text-[31px]">{m.title}</h1>
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", MEETING_STATUS_STYLE[m.status] ?? "bg-canvas text-body")}>{m.status}</span>
              {canManage ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label="Meeting actions" className="hover:bg-surface flex size-9 items-center justify-center rounded-full">
                      <MoreVertical className="size-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => setEditing(true)}>Reschedule / edit</DropdownMenuItem>
                    <DropdownMenuItem destructive onSelect={() => setDeleting(true)}>
                      Delete meeting
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {m.project ? (
              <Link href={`/projects/${m.project.id}`} className="flex items-center gap-2 text-sm hover:underline">
                <span className="size-8 rounded-full bg-[#F3ECFA]" aria-hidden />
                {m.project.name}
              </Link>
            ) : null}
            {m.participants.length ? <AvatarStack users={m.participants} max={6} size={32} /> : null}
            <span className="flex h-7 items-center gap-2 text-xs text-[#383838]">
              <CalendarDays className="size-4" aria-hidden />
              {formatLongDate(m.meeting_date)}
            </span>
            <span className="flex h-7 items-center gap-2 text-xs text-[#383838]">
              <Clock className="size-4" aria-hidden />
              {formatClock(m.start_time)} - {formatClock(m.end_time)}
            </span>
          </div>

          <div className="relative flex h-[240px] items-center justify-center overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0b1b3d] via-[#123c8f] to-[#005afb] sm:h-[323px]">
            {m.meeting_link ? (
              <a href={m.meeting_link} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-3 text-white">
                <span className="flex size-16 items-center justify-center rounded-full bg-white/20 backdrop-blur transition-transform group-hover:scale-105">
                  <Play className="size-8 fill-white" />
                </span>
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  Join meeting <ExternalLink className="size-4" aria-hidden />
                </span>
              </a>
            ) : (
              <p className="text-sm text-white/80">No meeting link was provided.</p>
            )}
          </div>

          <div>
            <div role="tablist" aria-label="Meeting details" className="flex items-end">
              {([["summary", "AI Summary"], ["note", "Note"]] as const).map(([id2, label]) => (
                <button
                  key={id2}
                  role="tab"
                  aria-selected={tab === id2}
                  onClick={() => setTab(id2)}
                  className={cn("rounded-t-lg px-5 py-2.5 text-sm", tab === id2 ? "bg-line text-[#383838]" : "text-[#383838]/70 hover:bg-line/60")}
                >
                  {label}
                </button>
              ))}
            </div>
            <div role="tabpanel" className="bg-line min-h-[200px] rounded-b-[20px] rounded-tr-[20px] p-4 pt-5">
              {tab === "summary" ? (
                <SummaryPanel meeting={m} canManage={canManage} />
              ) : (
                <div className="flex flex-col gap-3">
                  <h3 className="text-ink text-2xl font-medium">Note</h3>
                  <p className="text-ink text-base break-words whitespace-pre-wrap">{m.description?.trim() || "No notes were added to this meeting."}</p>
                  {m.creator ? <p className="text-body text-sm">Organised by {m.creator.name}</p> : null}
                </div>
              )}
            </div>
          </div>
        </div>
        <TranscriptPanel key={m.participants.map((p) => `${p.id}${p.attended ? 1 : 0}`).join()} meeting={m} canManage={canManage} />
      </div>
      {canManage ? <MeetingFormDialog open={editing} onOpenChange={setEditing} meeting={m} /> : null}
      <ConfirmDialog open={deleting} onOpenChange={setDeleting} title="Delete meeting?" description={<><strong>{m.title}</strong> and its summary will be permanently removed.</>} loading={remove.isPending} onConfirm={confirmDelete} />
    </>
  );
}
