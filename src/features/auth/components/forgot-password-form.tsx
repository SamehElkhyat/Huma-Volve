"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { applyApiErrors } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { useForgotPassword } from "../hooks";
import { forgotFormSchema, type ForgotForm } from "../schemas";
import { AuthCard } from "./auth-card";

export function ForgotPasswordForm() {
  const router = useRouter();
  const forgot = useForgotPassword();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ForgotForm>({
    resolver: zodResolver(forgotFormSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await forgot.mutateAsync(values);
      toast.success(res.message ?? "A reset code has been sent if the account exists.");
      router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  return (
    <AuthCard title="Forgot Password" subtitle="Enter your email and we’ll send you a 6-digit code.">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Field label="Email" icon={<Mail />} type="email" autoComplete="email" placeholder="Your Email" error={errors.email?.message} {...register("email")} />
        <Button type="submit" loading={forgot.isPending} className="w-full">
          Send code
        </Button>
        <p className="text-body text-center text-base">
          Remembered it?{" "}
          <Link href="/login" className="text-link font-bold">
            Sign In
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
