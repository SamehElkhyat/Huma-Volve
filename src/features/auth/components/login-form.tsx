"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { applyApiErrors, safeNext } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Field } from "@/shared/ui/field";
import { useLogin } from "../hooks";
import { loginFormSchema, type LoginForm as LoginValues } from "../schemas";
import { AuthCard, OrDivider } from "./auth-card";
import { GoogleButton } from "./google-button";

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const login = useLogin();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      router.replace(next);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  return (
    <AuthCard title="Sign In" subtitle="Welcome back, you’ve been missed!">
      <GoogleButton />
      <OrDivider />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-6">
          <Field label="Email" icon={<Mail />} type="email" autoComplete="email" placeholder="Your Email" error={errors.email?.message} {...register("email")} />
          <Field label="Password" icon={<Lock />} type="password" autoComplete="current-password" placeholder="Password" error={errors.password?.message} {...register("password")} />
          <div className="flex items-center justify-between gap-4">
            <Checkbox label="Remember Me" {...register("remember")} />
            <Link href="/forgot-password" className="text-primary text-base">
              Forget Password?
            </Link>
          </div>
        </div>
        <Button type="submit" loading={login.isPending} className="w-full">
          Log in
        </Button>
        <p className="text-body text-center text-base">
          Don’t have an account yet?{" "}
          <Link href="/register" className="text-link font-bold">
            Sign Up
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
