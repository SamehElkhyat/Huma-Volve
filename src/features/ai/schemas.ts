import { z } from "zod";
import { dataEnvelope } from "@/core/http/envelope";

export const askResponseSchema = dataEnvelope(
  z.object({
    query: z.string(),
    answer: z.string(),
    project_id: z.number().nullish(),
    suggested_actions: z.array(z.string()).default([]),
    source: z.string().nullish(),
    model: z.string().nullish(),
  }),
);

/** AI configuration rows: `value` is typed by `type` (boolean/string/number), so keep it open. */
export const aiSettingsSchema = dataEnvelope(
  z.array(
    z.object({
      id: z.number(),
      key: z.string(),
      value: z.union([z.boolean(), z.string(), z.number(), z.array(z.string()), z.null()]),
      type: z.string().nullish(),
      description: z.string().nullish(),
      updated_at: z.string().nullish(),
    }),
  ),
);
export type AiSetting = z.infer<typeof aiSettingsSchema>["data"][number];

export const PROMPT_SUGGESTIONS = [
  "Give me an executive summary of our workspace progress and upcoming deadlines.",
  "Are there any overdue tasks that require immediate attention?",
  "Which projects are at risk of missing their deadline?",
] as const;
