"use client";

import { Crown, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { useTeams } from "@/features/teams/hooks";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { ProgressBar } from "@/shared/ui/progress";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useAssignTeams, useProjectTeams, useRemoveTeam } from "../hooks";
import type { ProjectTeam } from "../schemas";

function AssignTeamsDialog({ projectId, assignedIds, open, onOpenChange }: { projectId: number; assignedIds: number[]; open: boolean; onOpenChange: (o: boolean) => void }) {
  const teams = useTeams({ per_page: 100 });
  const assign = useAssignTeams(projectId);
  const [selected, setSelected] = useState<number[]>([]);
  const available = teams.data?.items.filter((t) => !assignedIds.includes(t.id)) ?? [];

  async function submit() {
    try {
      await assign.mutateAsync([...assignedIds, ...selected]);
      toast.success("Teams assigned");
      setSelected([]);
      onOpenChange(false);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Assign teams"
        description="Pick the teams that should work on this project."
        footer={
          <>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={assign.isPending} disabled={selected.length === 0}>
              Assign {selected.length || ""}
            </Button>
          </>
        }
      >
        {teams.isPending ? (
          <Skeleton className="h-32" />
        ) : teams.isError ? (
          <ErrorState error={teams.error} onRetry={() => teams.refetch()} />
        ) : available.length === 0 ? (
          <EmptyState title="All teams are already assigned" />
        ) : (
          <ul className="flex flex-col gap-2">
            {available.map((t) => (
              <li key={t.id}>
                <label className="border-line hover:bg-canvas flex cursor-pointer items-center gap-3 rounded-xl border p-3">
                  <input type="checkbox" className="accent-primary size-4" checked={selected.includes(t.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, t.id] : selected.filter((id) => id !== t.id))} />
                  <span className="flex-1 text-sm">{t.name}</span>
                  <span className="text-body text-xs">{t.members_count} members</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TeamCard({ team, canManage, onRemove }: { team: ProjectTeam; canManage: boolean; onRemove: () => void }) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="truncate">{team.name}</CardTitle>
          <p className="text-secondary-700 mt-1 text-xs">
            {team.completed_tasks}/{team.total_tasks} tasks · {Math.round(team.completion_percentage)}% complete
          </p>
        </div>
        {canManage ? (
          <button type="button" onClick={onRemove} aria-label={`Remove ${team.name} from project`} className="text-body hover:text-danger hover:bg-danger-soft flex size-8 shrink-0 items-center justify-center rounded-full">
            <X className="size-5" />
          </button>
        ) : null}
      </div>
      <ProgressBar value={team.completion_percentage} height={6} label={`${team.name} completion`} />
      {team.members.length === 0 ? (
        <p className="text-body text-sm">This team has no members yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {team.members.map((m) => (
            <li key={m.id} className="flex items-center gap-2">
              <span className="relative">
                <Avatar name={m.name} src={m.avatar_url} size={24} className="ring-secondary-50 ring-[1.5px]" />
                {m.is_leader ? <Crown className="text-warning absolute -top-1.5 -right-1.5 size-3.5" aria-label="Team leader" /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-secondary flex items-center gap-2 text-xs font-medium">
                  <span className="truncate">{m.name}</span>
                  {m.role_in_team ? <span className="text-secondary-700 text-[10px] font-normal">{m.is_leader ? "Leader" : m.role_in_team}</span> : null}
                </span>
                <span className="mt-1 flex items-center gap-3">
                  <ProgressBar value={m.progress_percentage} height={4} label={`${m.name} progress`} />
                  <span className="text-secondary-700 text-xs">{m.tasks_completed}/{m.tasks_total}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ProjectTeamsTab({ projectId, canManage }: { projectId: number; canManage: boolean }) {
  const { data, isPending, isError, error, refetch } = useProjectTeams(projectId);
  const remove = useRemoveTeam(projectId);
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<ProjectTeam | null>(null);

  async function confirmRemove() {
    if (!removing) return;
    try {
      await remove.mutateAsync(removing.id);
      toast.success("Team removed from project");
      setRemoving(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {canManage ? (
        <div className="flex justify-end">
          <Button onClick={() => setAssigning(true)} leftIcon={<Plus className="size-4" />}>
            Assign teams
          </Button>
        </div>
      ) : null}
      {isPending ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-64 rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load project teams" />
        </Card>
      ) : data.length === 0 ? (
        <Card>
          <EmptyState title="No teams assigned" description={canManage ? "Assign a team so its members can work on this project." : undefined} />
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.map((t) => (
            <TeamCard key={t.id} team={t} canManage={canManage} onRemove={() => setRemoving(t)} />
          ))}
        </div>
      )}
      <AssignTeamsDialog projectId={projectId} assignedIds={data?.map((t) => t.id) ?? []} open={assigning} onOpenChange={setAssigning} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Remove team?"
        description={<><strong>{removing?.name}</strong> will no longer be assigned to this project.</>}
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
