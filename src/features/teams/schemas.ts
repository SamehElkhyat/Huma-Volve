import { z } from "zod";
import { dataEnvelope, nestedPageSchema } from "@/core/http/envelope";

export const teamMemberSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullish(),
  job_title: z.string().nullish(),
  avatar_url: z.string().nullish(),
  role_in_team: z.string().nullish(),
  is_leader: z.boolean().default(false),
  joined_at: z.string().nullish(),
});
export type TeamMember = z.infer<typeof teamMemberSchema>;

export const teamSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullish(),
  creator: z.object({ id: z.number(), name: z.string() }).nullish(),
  members_count: z.number().default(0),
  active_projects_count: z.number().default(0),
  members: z.array(teamMemberSchema).default([]),
  created_at: z.string().nullish(),
});
export type Team = z.infer<typeof teamSchema>;

export const teamPageSchema = dataEnvelope(nestedPageSchema(teamSchema));
export const teamDetailSchema = dataEnvelope(teamSchema);
export const teamRolesSchema = dataEnvelope(z.object({ roles: z.array(z.object({ value: z.string(), is_leader: z.boolean() })) }));

/* ---------- Form ---------- */
export const teamFormSchema = z.object({
  name: z.string().trim().min(1, "Team name is required").max(255),
  description: z.string().max(1000).optional(),
});
export type TeamFormValues = z.infer<typeof teamFormSchema>;

export interface MemberAssignment {
  user_id: number;
  role_in_team: string;
}
