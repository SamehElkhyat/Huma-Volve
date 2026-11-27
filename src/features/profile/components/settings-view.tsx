"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Camera, Check, Hourglass, Lock, Mail, Phone, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { applyApiErrors } from "@/shared/lib/forms";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { LabeledField } from "@/shared/ui/labeled-field";
import { Skeleton } from "@/shared/ui/skeleton";
import { ErrorState } from "@/shared/ui/states";
import { useChangePassword, useProfile, useRemoveAvatar, useUpdateProfile } from "../hooks";
import { AVATAR_MAX_BYTES, AVATAR_TYPES, passwordFormSchema, profileFormSchema, type PasswordFormValues, type Profile, type ProfileFormValues } from "../schemas";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-[75px]">
      <div className="flex shrink-0 flex-col gap-2 lg:w-[260px]">
        <h2 className="text-base font-bold text-[#1E293B]">{title}</h2>
        <p className="text-sm leading-[1.6] text-[#475569]">{description}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-6 rounded-[32px] border border-[#E2E8F0] bg-white p-4 sm:p-6">{children}</div>
    </div>
  );
}

function AvatarEditor({ profile }: { profile: Profile }) {
  const update = useUpdateProfile();
  const remove = useRemoveAvatar();
  const input = useRef<HTMLInputElement>(null);
  const { user } = profile;

  async function onPick(files: FileList | null) {
    const file = files?.[0];
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) return void toast.error("Use a JPG, PNG or WebP image.");
    if (file.size > AVATAR_MAX_BYTES) return void toast.error("The image must be 2 MB or smaller.");
    try {
      await update.mutateAsync({ values: {}, avatar: file });
      toast.success("Profile photo updated");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  async function onRemove() {
    try {
      await remove.mutateAsync();
      toast.success("Profile photo removed");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative shrink-0">
        <Avatar name={user.name} src={user.avatar_url} size={92} className="ring-1 ring-[#B5B5B5]" />
        <input ref={input} type="file" accept={AVATAR_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-label="Choose a profile photo" onChange={(e) => onPick(e.target.files)} />
        <button type="button" onClick={() => input.current?.click()} disabled={update.isPending} aria-label="Change profile photo" className="bg-primary-soft text-primary hover:bg-primary/20 absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full disabled:opacity-60">
          <Camera className="size-5" />
        </button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="text-ink truncate text-[26px] leading-[38px] font-extrabold tracking-tight sm:text-3xl">{user.name}</h1>
        {user.avatar_url ? (
          <button type="button" onClick={onRemove} disabled={remove.isPending} className="text-danger flex w-fit items-center gap-1.5 text-sm font-medium disabled:opacity-60">
            <Trash2 className="size-4" /> Remove photo
          </button>
        ) : (
          <span className="text-body text-sm">JPG, PNG or WebP · max 2 MB</span>
        )}
      </div>
    </div>
  );
}

function PersonalForm({ profile }: { profile: Profile }) {
  const update = useUpdateProfile();
  const { user } = profile;
  const { register, handleSubmit, setError, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name, phone: user.phone ?? "", job_title: user.job_title ?? "", years_of_experience: user.years_of_experience ?? undefined },
  });
  const onSubmit = handleSubmit(async (values) => {
    try {
      await update.mutateAsync({ values });
      toast.success("Profile saved");
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Section title="Personal Info" description="You can change your personal information settings here.">
        <div className="grid gap-6 sm:grid-cols-2">
          <LabeledField label="Full Name" icon={<User />} error={errors.name?.message} {...register("name")} />
          <LabeledField label="Email Address" icon={<Mail />} value={user.email} readOnly hint="Email cannot be changed here." />
          <LabeledField label="Phone Number" icon={<Phone />} type="tel" placeholder="+20 100 000 0000" error={errors.phone?.message} {...register("phone")} />
          <LabeledField label="Availability Status" value={user.available_status ? user.available_status.replace(/^./, (c) => c.toUpperCase()) : "—"} readOnly />
        </div>
      </Section>
      <Section title="Experience" description="You can change Experience settings here.">
        <div className="grid gap-6 sm:grid-cols-2">
          <LabeledField label="Job Title" icon={<Briefcase />} error={errors.job_title?.message} {...register("job_title")} />
          <LabeledField label="Years of Experience" icon={<Hourglass />} type="number" min={0} inputMode="numeric" error={errors.years_of_experience?.message} {...register("years_of_experience", { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) })} />
          <LabeledField label="Current Team / Project" value={user.current_project?.name ?? profile.projects[0]?.name ?? "—"} readOnly className="sm:col-span-2" />
        </div>
      </Section>
      <div className="border-t border-[#CBD5E1] py-6">
        <Button type="submit" loading={update.isPending} disabled={!isDirty} rightIcon={<Check className="size-5" />} className="w-full py-2.5 text-sm font-bold">
          Save
        </Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const change = useChangePassword();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { current_password: "", password: "", password_confirmation: "" },
  });
  const onSubmit = handleSubmit(async (values) => {
    try {
      await change.mutateAsync(values);
      toast.success("Password changed");
      reset();
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate>
      <Section title="Password" description="Choose a strong password you do not use anywhere else.">
        <LabeledField label="Current password" icon={<Lock />} type="password" autoComplete="current-password" error={errors.current_password?.message} {...register("current_password")} />
        <div className="grid gap-6 sm:grid-cols-2">
          <LabeledField label="New password" icon={<Lock />} type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
          <LabeledField label="Confirm new password" icon={<Lock />} type="password" autoComplete="new-password" error={errors.password_confirmation?.message} {...register("password_confirmation")} />
        </div>
        <Button type="submit" variant="outline" loading={change.isPending} className="self-end">
          Update password
        </Button>
      </Section>
    </form>
  );
}

export function SettingsView() {
  const { data, isPending, isError, error, refetch } = useProfile();
  if (isPending)
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-24" />
        <Skeleton className="h-72" />
      </div>
    );
  if (isError)
    return (
      <Card>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load your settings" />
      </Card>
    );
  return (
    <div className="flex flex-col gap-10">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/profile" className="text-black/60 hover:text-black">
          Profile
        </Link>
        <span className="mx-2 text-black/60" aria-hidden>
          ›
        </span>
        <span aria-current="page">Settings</span>
      </nav>
      <AvatarEditor profile={data} />
      <PersonalForm key={data.user.updated_at} profile={data} />
      <PasswordForm />
    </div>
  );
}
