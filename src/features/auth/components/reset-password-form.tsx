"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { errorMessage, isApiError } from "@/core/http/errors";
import { applyApiErrors } from "@/shared/lib/forms";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { useForgotPassword, useResetPassword, useVerifyOtp } from "../hooks";
import { otpFormSchema, resetFormSchema, type ResetForm } from "../schemas";
import { AuthCard } from "./auth-card";

/** Step 1: verify the emailed 6-digit code. Step 2: choose a new password. */
export function ResetPasswordForm() {
  const email = useSearchParams().get("email") ?? "";
  const [otp, setOtp] = useState<string | null>(null);

  if (!email) {
    return (
      <AuthCard title="Reset Password" subtitle="Start by requesting a reset code for your email.">
        <Link href="/forgot-password" className="text-link text-center font-bold">
          Request a code
        </Link>
      </AuthCard>
    );
  }
  return otp === null ? <OtpStep email={email} onVerified={setOtp} /> : <PasswordStep email={email} otp={otp} onBack={() => setOtp(null)} />;
}

function OtpStep({ email, onVerified }: { email: string; onVerified: (otp: string) => void }) {
  const verify = useVerifyOtp();
  const resend = useForgotPassword();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<{ otp: string }>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = handleSubmit(async ({ otp }) => {
    try {
      await verify.mutateAsync({ email, otp });
      onVerified(otp);
    } catch (e) {
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  async function sendAgain() {
    try {
      await resend.mutateAsync({ email });
      toast.success("A new code has been sent.");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <AuthCard title="Verify Code" subtitle={`Enter the 6-digit code sent to ${email}.`}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Field
          label="Verification code"
          icon={<KeyRound />}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          error={errors.otp?.message}
          {...register("otp")}
        />
        <Button type="submit" loading={verify.isPending} className="w-full">
          Verify
        </Button>
        <p className="text-body text-center text-base">
          Didn’t get a code?{" "}
          <button type="button" onClick={sendAgain} disabled={resend.isPending} className="text-link font-bold disabled:opacity-60">
            Send again
          </button>
        </p>
      </form>
    </AuthCard>
  );
}

function PasswordStep({ email, otp, onBack }: { email: string; otp: string; onBack: () => void }) {
  const router = useRouter();
  const reset = useResetPassword();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ResetForm>({
    resolver: zodResolver(resetFormSchema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ email, otp, ...values });
      toast.success("Password updated. Please sign in.");
      router.replace("/login");
    } catch (e) {
      // An invalid/expired code surfaces on `otp`; send the user back to re-enter it.
      if (isApiError(e) && e.fieldErrors.otp) {
        toast.error(errorMessage(e));
        onBack();
        return;
      }
      if (!applyApiErrors(e, setError)) toast.error(errorMessage(e));
    }
  });

  return (
    <AuthCard title="New Password" subtitle="Choose a password with at least 8 characters.">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Field label="New password" icon={<Lock />} type="password" autoComplete="new-password" placeholder="Password" error={errors.password?.message} {...register("password")} />
        <Field label="Confirm password" icon={<Lock />} type="password" autoComplete="new-password" placeholder="Confirm password" error={errors.password_confirmation?.message} {...register("password_confirmation")} />
        <Button type="submit" loading={reset.isPending} className="w-full">
          Reset password
        </Button>
      </form>
    </AuthCard>
  );
}
