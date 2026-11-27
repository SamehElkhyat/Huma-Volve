import { z } from "zod";
import { dataEnvelope, nestedPageSchema, paginatorSchema } from "@/core/http/envelope";
import { userSchema } from "@/features/auth/schemas";
import { fileSchema } from "@/features/files/schemas";
import { taskSchema } from "@/features/tasks/schemas";

export const profileSchema = dataEnvelope(
  z.object({
    user: userSchema.extend({ current_project: z.object({ id: z.number(), name: z.string() }).nullish() }),
    stats: z.object({ completed_tasks: z.number(), total_tasks: z.number(), hours_worked: z.number() }),
    recent_activities: z.array(z.object({ id: z.number(), category: z.string().nullish(), action: z.string().nullish(), description: z.string(), created_at: z.string() })).default([]),
    teams: z.array(z.object({ id: z.number(), name: z.string() }).passthrough()).default([]),
    projects: z.array(z.object({ id: z.number(), name: z.string() }).passthrough()).default([]),
  }),
);
export type Profile = z.infer<typeof profileSchema>["data"];

/** `/auth/profile/tasks` returns a raw Laravel paginator inside `data` (shape C). */
export const myTasksSchema = dataEnvelope(paginatorSchema(taskSchema.omit({ assignee: true, creator: true, attachments_count: true }).extend({ attachments_count: z.number().default(0) })));
export const myFilesSchema = dataEnvelope(nestedPageSchema(fileSchema));

/* ---------- Forms ---------- */
export const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  phone: z.string().max(30).optional(),
  job_title: z.string().max(255).optional(),
  years_of_experience: z.number().int("Use a whole number").min(0, "Cannot be negative").max(80).optional(),
});
export type ProfileFormValues = z.infer<typeof profileFormSchema>;

/** Field names verified live: current_password / password / password_confirmation. */
export const passwordFormSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirmation: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.password === v.password_confirmation, { path: ["password_confirmation"], message: "Passwords do not match" });
export type PasswordFormValues = z.infer<typeof passwordFormSchema>;

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
