import { z } from "zod";
import { dataEnvelope } from "@/core/http/envelope";

/** Authenticated user as returned by `/auth/login`, `/auth/register` and `/auth/me`. */
export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  job_title: z.string().nullish(),
  about: z.string().nullish(),
  years_of_experience: z.number().nullish(),
  phone: z.string().nullish(),
  avatar_url: z.string().nullish(),
  status: z.string(),
  available_status: z.string().nullish(),
  roles: z.array(z.string()),
  google_linked: z.boolean().optional(),
  facebook_linked: z.boolean().optional(),
  linkedin_linked: z.boolean().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});
export type User = z.infer<typeof userSchema>;

export const authResponseSchema = dataEnvelope(z.object({ user: userSchema }));
export const messageResponseSchema = z.object({ success: z.boolean(), message: z.string().nullish() });

/* ---------- Form schemas (client-side validation mirrors backend rules) ---------- */

const email = z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address"));

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
  remember: z.boolean(),
});
export type LoginForm = z.infer<typeof loginFormSchema>;

export const registerFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(255),
  email,
  password: z.string().min(8, "Password must be at least 8 characters"),
  remember: z.boolean(),
});
export type RegisterForm = z.infer<typeof registerFormSchema>;

export const forgotFormSchema = z.object({ email });
export type ForgotForm = z.infer<typeof forgotFormSchema>;

export const otpFormSchema = z.object({ otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code") });

export const resetFormSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirmation: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.password_confirmation, { path: ["password_confirmation"], message: "Passwords do not match" });
export type ResetForm = z.infer<typeof resetFormSchema>;
