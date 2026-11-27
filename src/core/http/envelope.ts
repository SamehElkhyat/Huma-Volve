import { z } from "zod";

/**
 * The backend wraps every payload as `{ success, message, data }`, but exposes FOUR different
 * pagination shapes. Everything is normalised to `Page<T>` here and nowhere else.
 */

export interface PageMeta {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface Page<T> {
  items: T[];
  meta: PageMeta;
  /** Extra counters some endpoints add to `meta` (e.g. notifications.unread_count). */
  extra: Record<string, number>;
}

const metaSchema = z
  .object({
    current_page: z.number(),
    last_page: z.number(),
    per_page: z.number(),
    total: z.number(),
  })
  .catchall(z.unknown());

function toMeta(m: z.infer<typeof metaSchema>): { meta: PageMeta; extra: Record<string, number> } {
  const extra: Record<string, number> = {};
  for (const [k, v] of Object.entries(m)) {
    if (typeof v === "number" && !["current_page", "last_page", "per_page", "total", "from", "to"].includes(k)) {
      extra[k] = v;
    }
  }
  return {
    meta: { currentPage: m.current_page, lastPage: m.last_page, perPage: m.per_page, total: m.total },
    extra,
  };
}

/** Shape A — `data: { data: T[], links, meta }` (projects, tasks, meetings, teams, files, messages).
 * Use with `dataEnvelope(nestedPageSchema(item))`. */
export function nestedPageSchema<T extends z.ZodType>(item: T) {
  return z
    .object({ data: z.array(item), meta: metaSchema })
    .transform((d): Page<z.infer<T>> => ({ items: d.data, ...toMeta(d.meta) }));
}

/** Shape C — Laravel paginator placed in `data` (profile tasks). */
export function paginatorSchema<T extends z.ZodType>(item: T) {
  return z
    .object({
      data: z.array(item),
      current_page: z.number(),
      last_page: z.number(),
      per_page: z.number(),
      total: z.number(),
    })
    .transform(
      (d): Page<z.infer<T>> => ({
        items: d.data,
        meta: { currentPage: d.current_page, lastPage: d.last_page, perPage: d.per_page, total: d.total },
        extra: {},
      }),
    );
}

export const envelopeBase = z.object({
  success: z.boolean(),
  message: z.string().nullish(),
});

/** Parses `{success,message,data}` and validates `data` with the provided schema. */
export function dataEnvelope<T extends z.ZodType>(data: T) {
  return envelopeBase.extend({ data });
}

/** Envelope for shape B where `meta` is a sibling of `data`. */
export function topLevelPageEnvelope<T extends z.ZodType>(item: T) {
  return envelopeBase
    .extend({ data: z.array(item), meta: metaSchema })
    .transform((d): Page<z.infer<T>> => ({ items: d.data, ...toMeta(d.meta) }));
}
