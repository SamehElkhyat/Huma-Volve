import { cn } from "@/shared/lib/cn";

const TONE: Record<string, string> = {
  "In Progress": "text-pink",
  Completed: "text-success",
  Pending: "text-warning",
  Planning: "text-primary",
  "On Hold": "text-secondary-700",
  Cancelled: "text-danger",
};

/** Figma shows project status as coloured text (no pill). */
export function ProjectStatus({ status, className }: { status: string; className?: string }) {
  return <span className={cn("text-sm", TONE[status] ?? "text-secondary-700", className)}>{status}</span>;
}
