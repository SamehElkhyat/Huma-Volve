"use client";

import { ChevronRight, Crown, MoreVertical, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage, isApiError } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { useUsers } from "@/features/users/hooks";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Select } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useAssignMembers, useDeleteTeam, useRemoveMember, useTeam, useTeamRoles, useUpdateTeam } from "../hooks";
import type { Team, TeamMember } from "../schemas";
import { TeamFormDialog } from "./teams-view";

function MemberDialog({ team, open, onOpenChange, editing }: { team: Team; open: boolean; onOpenChange: (o: boolean) => void; editing?: TeamMember }) {
  const users = useUsers({ per_page: 100 }, open && !editing);
  const roles = useTeamRoles();
  const assign = useAssignMembers(team.id);
  const [userId, setUserId] = useState<number | undefined>(editing?.id);
  const [role, setRole] = useState(editing?.role_in_team ?? "Member");
  const candidates = (users.data?.items ?? []).filter((u) => !team.members.some((m) => m.id === u.id));

  async function submit() {
    if (!userId) return;
    try {
      await assign.mutateAsync([{ user_id: userId, role_in_team: role }]);
      toast.success(editing ? "Role updated" : "Member added");
      onOpenChange(false);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editing ? `Change role · ${editing.name}` : "Add member"}
        footer={
          <>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={assign.isPending} disabled={!userId}>
              {editing ? "Save role" : "Add member"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4 pt-2">
          {!editing ? (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-body text-xs">Person</span>
              <Select variant="field" wrapperClassName="w-full" className="h-12" value={userId ?? ""} onChange={(e) => setUserId(e.target.value ? Number(e.target.value) : undefined)}>
                <option value="">{users.isPending ? "Loading…" : "Select a person…"}</option>
                {candidates.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </label>
          ) : null}
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-body text-xs">Role in team</span>
            <Select variant="field" wrapperClassName="w-full" className="h-12" value={role} onChange={(e) => setRole(e.target.value)}>
              {(roles.data?.map((r) => r.value) ?? ["Member"]).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TeamDetailView({ id }: { id: number }) {
  const router = useRouter();
  const session = useSession();
  const canManage = can(session.data?.roles, "teams.manage");
  const { data: team, isPending, isError, error, refetch } = useTeam(id);
  const update = useUpdateTeam(id);
  const del = useDeleteTeam();
  const removeMember = useRemoveMember(id);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);
  const [roleFor, setRoleFor] = useState<TeamMember | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  if (isPending) return <Skeleton className="h-96" aria-busy="true" />;
  if (isError)
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title={isApiError(error) && error.isNotFound ? "Team not found" : "Couldn't load this team"} />
        <div className="flex justify-center pb-6">
          <Link href="/teams" className="text-primary text-sm font-medium">
            Back to teams
          </Link>
        </div>
      </Card>
    );

  async function confirmDelete() {
    try {
      await del.mutateAsync(id);
      toast.success("Team deleted");
      router.replace("/teams");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  async function confirmRemove() {
    if (!removing) return;
    try {
      await removeMember.mutateAsync(removing.id);
      toast.success("Member removed");
      setRemoving(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm">
        <Link href="/teams" className="text-black/60 hover:text-black">
          Teams
        </Link>
        <ChevronRight className="size-4 text-black/60" aria-hidden />
        <span aria-current="page">{team.name}</span>
      </nav>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-ink text-2xl leading-[1.5] font-semibold break-words sm:text-[31px]">{team.name}</h1>
          <p className="text-secondary-700 mt-1 text-sm">{team.description || "No description."}</p>
        </div>
        {canManage ? (
          <div className="flex items-center gap-2">
            <Button onClick={() => setAdding(true)} leftIcon={<UserPlus className="size-4" />}>
              Add member
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Team actions" className="hover:bg-surface flex size-10 items-center justify-center rounded-full">
                  <MoreVertical className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setEditing(true)}>Edit team</DropdownMenuItem>
                <DropdownMenuItem destructive onSelect={() => setDeleting(true)}>
                  Delete team
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>
      <Card className="p-4 md:p-5">
        <CardTitle className="mb-4">Members ({team.members_count})</CardTitle>
        {team.members.length === 0 ? (
          <EmptyState icon={<UserPlus />} title="No members yet" description={canManage ? "Add people to this team." : undefined} />
        ) : (
          <ul>
            {team.members.map((m) => (
              <li key={m.id} className="border-line flex items-center gap-3 border-b py-3 first:pt-0 last:border-b-0">
                <Avatar name={m.name} src={m.avatar_url} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-sm font-medium">
                    {m.name}
                    {m.is_leader ? <Crown className="text-warning size-4 shrink-0" aria-label="Team leader" /> : null}
                  </p>
                  <p className="text-body truncate text-xs">{[m.role_in_team, m.job_title].filter(Boolean).join(" · ")}</p>
                </div>
                {canManage ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setRoleFor(m)}>
                      Role
                    </Button>
                    <button type="button" onClick={() => setRemoving(m)} aria-label={`Remove ${m.name}`} className="text-body hover:text-danger hover:bg-danger-soft flex size-9 items-center justify-center rounded-full">
                      <X className="size-5" />
                    </button>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {canManage ? (
        <>
          <TeamFormDialog open={editing} onOpenChange={setEditing} title="Edit team" initial={{ name: team.name, description: team.description ?? "" }} pending={update.isPending} onSubmit={async (v) => { await update.mutateAsync(v); toast.success("Team updated"); }} />
          {adding ? <MemberDialog team={team} open onOpenChange={setAdding} /> : null}
          {roleFor ? <MemberDialog key={roleFor.id} team={team} open onOpenChange={(o) => !o && setRoleFor(null)} editing={roleFor} /> : null}
          <ConfirmDialog open={deleting} onOpenChange={setDeleting} title="Delete team?" description={<><strong>{team.name}</strong> will be removed from every project it is assigned to.</>} loading={del.isPending} onConfirm={confirmDelete} />
          <ConfirmDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)} title="Remove member?" description={<><strong>{removing?.name}</strong> will leave this team.</>} confirmLabel="Remove" loading={removeMember.isPending} onConfirm={confirmRemove} />
        </>
      ) : null}
    </>
  );
}
