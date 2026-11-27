import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

/** White card, 1px #F3F4F6 border, 16px radius, 20px padding — the dashboard/project card base. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-line bg-surface rounded-card border p-5", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-ink text-xl leading-[1.5] font-medium", className)} {...props} />;
}
