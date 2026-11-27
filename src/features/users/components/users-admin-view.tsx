"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MoreVertical, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { can, ROLES } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { cn } from "@/shared/lib/cn";
import { applyApiErrors } from "@/shared/lib/forms";
import { PageHeader } from "@/shared/layout/page-header";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Field } from "@/shared/ui/field";
import { SelectField } from "@/shared/ui/form-fields";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useCreateUser, useDeleteUser, useUpdateUser, useUsers } from "../hooks";
import { USER_STATUSES, userFormSchema, type User, type UserFormValues } from "../schemas";

function UserForm({ user, onDone }: { user?: User; onDone: () => void }) {
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? 0);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      role: (user?.roles[0] as UserFormValues["role"]) ?? "Team Member",
      status: (user?.status as UserFormValues["status"]) ?? "active",
      job_title: user?.job_title ?? "",
      years_of_experience: user?.years_of_experience ?? undefined,
    },
  });
  const onSubmit = handleSubmit(async (v) => {
    if (!user && v.password.length < 8) return setError("password", { message: "Password must be at least 8 characters" });
    try {
      if (user) await update.mutateAsync(v);
      else await create.mutateAsync(v);
      toast.success(user ? "User updated" : "User created");
      onDone();
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });
  const pending = create.isPending || update.isPending;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 pt-2">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Full name" error={errors.name?.message} {...register("name")} />
        <Field label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <Field label={user ? "New password (optional)" : "Password"} type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        <Field label="Job title" error={errors.job_title?.message} {...register("job_title")} />
        <SelectField label="Role" error={errors.role?.message} {...register("role")}>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </SelectField>
        <SelectField label="Status" error={errors.status?.message} {...register("status")}>
          {USER_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectField>
        <Field label="Years of experience" type="number" min={0} error={errors.years_of_experience?.message} {...register("years_of_experience", { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) })} />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onDone} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {user ? "Save changes" : "Create user"}
        </Button>
      </div>
    </form>
  );
}

export function UsersAdminView() {
  const session = useSession();
  const canManage = can(session.data?.roles, "users.manage");
  const allowed = can(session.data?.roles, "users.read");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useUsers({ page }, allowed);
  const remove = useDeleteUser();
  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<User | null>(null);

  if (session.data && !allowed)
    return (
      <Card>
        <EmptyState title="You do not have access to user management" description="Ask an administrator if you need it." />
      </Card>
    );

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("User deleted");
      setDeleting(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)} rightIcon={<Plus className="size-4" />} className="py-3 pr-3 pl-5">
              Add User
            </Button>
          ) : null
        }
      />
      <Card className="p-4 md:p-5">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load users" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No users" />
        ) : (
          <ul className={cn(isFetching && "opacity-80")}>
            {data.items.map((u) => (
              <li key={u.id} className="border-line flex items-center gap-3 border-b py-3 first:pt-0 last:border-b-0">
                <Avatar name={u.name} src={u.avatar_url} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="text-body truncate text-xs">{[u.email, u.job_title].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="bg-canvas text-secondary-700 hidden rounded-full px-2.5 py-1 text-xs sm:inline">{u.roles[0] ?? "—"}</span>
                <span className={cn("hidden rounded-full px-2.5 py-1 text-xs sm:inline", u.status === "active" ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>{u.status}</span>
                {canManage ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button type="button" aria-label={`Actions for ${u.name}`} className="hover:bg-canvas flex size-8 items-center justify-center rounded-full">
                        <MoreVertical className="size-5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onSelect={() => setEditing(u)}>Edit</DropdownMenuItem>
                      {u.id !== session.data?.id ? (
                        <DropdownMenuItem destructive onSelect={() => setDeleting(u)}>
                          Delete
                        </DropdownMenuItem>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} /> : null}
      </Card>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent title="Add user" className="sm:max-w-[680px]">
          {creating ? <UserForm onDone={() => setCreating(false)} /> : null}
        </DialogContent>
      </Dialog>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent title="Edit user" className="sm:max-w-[680px]">
          {editing ? <UserForm key={editing.id} user={editing} onDone={() => setEditing(null)} /> : null}
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} title="Delete user?" description={<><strong>{deleting?.name}</strong> will lose access immediately.</>} loading={remove.isPending} onConfirm={confirmDelete} />
    </>
  );
}
