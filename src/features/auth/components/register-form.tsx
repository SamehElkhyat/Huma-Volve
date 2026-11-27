"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { applyApiErrors } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Field } from "@/shared/ui/field";
import { useRegister } from "../hooks";
import { registerFormSchema, type RegisterForm as RegisterValues } from "../schemas";
import { AuthCard, OrDivider } from "./auth-card";
import { GoogleButton } from "./google-button";

export function RegisterForm() {
  const router = useRouter();
  const signUp = useRegister();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "", remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signUp.mutateAsync(values);
      router.replace("/dashboard");
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  return (
    <AuthCard title="Sign Up" subtitle="Connect with every application!" emphasis="bold">
      <GoogleButton />
      <OrDivider />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-6">
          <Field label="Full Name" icon={<User />} autoComplete="name" placeholder="Full Name" error={errors.name?.message} {...register("name")} />
          <Field label="Email" icon={<Mail />} type="email" autoComplete="email" placeholder="Your Email" error={errors.email?.message} {...register("email")} />
          <Field label="Password" icon={<Lock />} type="password" autoComplete="new-password" placeholder="Password" error={errors.password?.message} {...register("password")} />
          <Checkbox label="Remember Me" {...register("remember")} />
        </div>
        <Button type="submit" loading={signUp.isPending} className="w-full">
          Sign up
        </Button>
        <p className="text-body text-center text-base">
          Already have an account?{" "}
          <Link href="/login" className="text-link font-bold">
            Sign In
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
