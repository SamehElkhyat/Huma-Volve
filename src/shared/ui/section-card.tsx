import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Card, CardTitle } from "./card";

interface SectionCardProps {
  title: string;
  /** Renders the blue "View All" link from the Figma card headers. */
  viewAllHref?: string;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export function SectionCard({ title, viewAllHref, actions, className, bodyClassName, children }: SectionCardProps) {
  return (
    <Card className={cn("flex min-w-0 flex-col gap-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        <div className="flex items-center gap-4">
          {actions}
          {viewAllHref ? (
            <Link href={viewAllHref} className="text-primary py-[9px] text-xs">
              View All
            </Link>
          ) : null}
        </div>
      </div>
      <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </Card>
  );
}
