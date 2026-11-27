/**
 * Canonical task vocabulary. The backend is inconsistent about casing
 * (`/dashboard` returns `in_progress` / `medium`, `/tasks` returns `In Progress` / `Medium`),
 * so every response is normalised through these helpers at the schema boundary.
 */

export const TASK_STATUSES = ["Pending", "In Progress", "In Review", "Completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export type Priority = (typeof PRIORITIES)[number];

const norm = (v: string) => v.trim().toLowerCase().replace(/[\s_-]+/g, "");

const STATUS_BY_KEY: Record<string, TaskStatus> = Object.fromEntries(TASK_STATUSES.map((s) => [norm(s), s]));
const PRIORITY_BY_KEY: Record<string, Priority> = Object.fromEntries(PRIORITIES.map((p) => [norm(p), p]));

export function normalizeStatus(v: string): TaskStatus {
  return STATUS_BY_KEY[norm(v)] ?? "Pending";
}

export function normalizePriority(v: string): Priority {
  return PRIORITY_BY_KEY[norm(v)] ?? "Medium";
}

/** Tailwind classes for the pill used by tasks (text colour + soft background, per Figma). */
export const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-success-soft text-success",
  Medium: "bg-warning-soft text-warning",
  High: "bg-danger-soft text-danger",
  Critical: "bg-pink-soft text-pink",
};

/** Plain coloured text, as used by the project table's Priority column. */
export const PRIORITY_TEXT: Record<Priority, string> = {
  Low: "text-success",
  Medium: "text-warning",
  High: "text-danger",
  Critical: "text-pink",
};
