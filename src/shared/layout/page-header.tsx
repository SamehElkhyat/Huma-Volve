import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** Page title row: H4 (31/600) on the left, primary action on the right. Wraps on small screens. */
export function PageHeader({ title, actions, className }: { title: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-center justify-between gap-4", className)}>
      <h1 className="text-ink text-2xl leading-[1.5] font-semibold sm:text-[31px]">{title}</h1>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
