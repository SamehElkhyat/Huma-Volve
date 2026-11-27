"use client";

import { Plus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { applyApiErrors } from "@/shared/lib/forms";
import { PageHeader } from "@/shared/layout/page-header";
import { AvatarStack } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { TextAreaField } from "@/shared/ui/form-fields";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useCreateTeam, useTeams } from "../hooks";
import { teamFormSchema, type TeamFormValues } from "../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

export function TeamFormDialog({ open, onOpenChange, initial, onSubmit, pending, title }: { open: boolean; onOpenChange: (o: boolean) => void; initial?: TeamFormValues; onSubmit: (v: TeamFormValues) => Promise<void>; pending: boolean; title: string }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<TeamFormValues>({ resolver: zodResolver(teamFormSchema), defaultValues: initial ?? { name: "", description: "" } });
  const submit = handleSubmit(async (v) => {
    try {
      await onSubmit(v);
      onOpenChange(false);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title}>
        {open ? (
          <form onSubmit={submit} noValidate className="flex flex-col gap-6 pt-2">
            <Field label="Team name" error={errors.name?.message} {...register("name")} />
            <TextAreaField label="Description" rows={3} error={errors.description?.message} {...register("description")} />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" loading={pending}>
                Save team
              </Button>
            </div>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function TeamsView() {
  const session = useSession();
  const canManage = can(session.data?.roles, "teams.manage");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const { data, isPending, isError, error, refetch, isFetching } = useTeams({ page, search: term || undefined });
  const create = useCreateTeam();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Teams"
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)} rightIcon={<Plus className="size-4" />} className="py-3 pr-3 pl-5">
              Add Team
            </Button>
          ) : null
        }
      />
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setTerm(search.trim());
        }}
        className="border-line bg-surface mb-6 flex h-10 w-full items-center gap-2 rounded-full border px-4 sm:w-[326px] focus-within:ring-1 focus-within:ring-primary"
      >
        <input value={search} onChange={(e) => setSearch(e.target.value)} type="search" placeholder="Search teams" aria-label="Search teams" className="font-rubik min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </form>
      {isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40 rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load teams" />
        </Card>
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState icon={<Users />} title={term ? "No teams match your search" : "No teams yet"} />
        </Card>
      ) : (
        <div className={isFetching ? "opacity-80" : undefined}>
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((t) => {
              const leader = t.members.find((m) => m.is_leader);
              return (
                <li key={t.id}>
                  <Link href={`/teams/${t.id}`} className="block h-full">
                    <Card className="hover:border-primary/40 flex h-full flex-col gap-4 transition-colors">
                      <CardTitle className="truncate">{t.name}</CardTitle>
                      <p className="text-secondary-700 line-clamp-2 min-h-10 text-sm">{t.description || "No description."}</p>
                      <div className="mt-auto flex items-center justify-between gap-3">
                        {t.members.length ? <AvatarStack users={t.members} max={5} size={28} /> : <span className="text-body text-xs">No members</span>}
                        <span className="text-secondary-700 text-xs">
                          {t.members_count} members · {t.active_projects_count} projects
                        </span>
                      </div>
                      {leader ? <p className="text-body text-xs">Lead: {leader.name}</p> : null}
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} />
        </div>
      )}
      <TeamFormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Add team"
        pending={create.isPending}
        onSubmit={async (v) => {
          await create.mutateAsync({ form: v, members: [] });
          toast.success("Team created");
        }}
      />
    </>
  );
}
