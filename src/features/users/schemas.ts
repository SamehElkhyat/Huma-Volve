import { z } from "zod";
import { dataEnvelope, topLevelPageEnvelope } from "@/core/http/envelope";
import { userSchema } from "@/features/auth/schemas";

export { userSchema };
export type { User } from "@/features/auth/schemas";

export const userPageSchema = topLevelPageEnvelope(userSchema);
export const userDetailSchema = dataEnvelope(userSchema);

export const USER_STATUSES = ["active", "inactive"] as const;

/* ---------- Admin form ---------- */
export const userFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  password: z.string().refine((v) => v === "" || v.length >= 8, "Password must be at least 8 characters"),
  role: z.enum(["Administrator", "Project Manager", "Team Member"]),
  status: z.enum(USER_STATUSES),
  job_title: z.string().max(255).optional(),
  years_of_experience: z.number().int().min(0).max(80).optional(),
});
export type UserFormValues = z.infer<typeof userFormSchema>;
