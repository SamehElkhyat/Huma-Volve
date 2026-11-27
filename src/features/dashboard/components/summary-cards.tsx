import { CheckCircle2, Clock3, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Card, CardTitle } from "@/shared/ui/card";
import { ProgressBar } from "@/shared/ui/progress";

interface StatCardProps {
  title: string;
  value: number;
  total: number;
  percentage: number;
  icon: ReactNode;
  iconClassName: string;
}

/** 310px stat card: title + tinted icon, big number, share-of-total caption and progress bar. */
function StatCard({ title, value, total, percentage, icon, iconClassName }: StatCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <CardTitle>{title}</CardTitle>
        <span className={cn("flex size-[39px] items-center justify-center rounded-full [&>svg]:size-5", iconClassName)} aria-hidden>
          {icon}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-ink text-[31px] leading-[1.5] font-semibold">{value}</span>
        <span className="text-muted text-sm">{Math.round(percentage)}% of all tasks</span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="text-secondary-700 flex justify-end text-xs font-medium">
          {value}/{total}
        </div>
        <ProgressBar value={total ? (value / total) * 100 : 0} height={6} label={`${title}: ${value} of ${total}`} />
      </div>
    </Card>
  );
}

function CompletionRing({ rate }: { rate: number }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, rate));
  return (
    <svg viewBox="0 0 94 94" className="size-[94px] shrink-0 -rotate-90" role="img" aria-label={`Completion rate ${Math.round(pct)}%`}>
      <circle cx="47" cy="47" r={r} fill="none" stroke="var(--color-secondary-50)" strokeWidth="9" />
      <circle cx="47" cy="47" r={r} fill="none" stroke="var(--color-primary)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-700" />
    </svg>
  );
}

export interface SummaryProps {
  total: number;
  pending: { value: number; pct: number };
  inProgress: { value: number; pct: number };
  completed: { value: number; pct: number };
  completionRate: number;
}

export function SummaryCards({ total, pending, inProgress, completed, completionRate }: SummaryProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
      <StatCard title="Pending Tasks" value={pending.value} total={total} percentage={pending.pct} icon={<Clock3 className="text-warning" />} iconClassName="bg-orange-soft" />
      <StatCard title="In Progress" value={inProgress.value} total={total} percentage={inProgress.pct} icon={<RefreshCw className="text-primary" />} iconClassName="bg-primary-soft" />
      <StatCard title="Completed" value={completed.value} total={total} percentage={completed.pct} icon={<CheckCircle2 className="text-success" />} iconClassName="bg-success-soft" />
      <Card className="flex items-center gap-3 sm:min-h-40">
        <div className="flex flex-1 flex-col gap-6">
          <CardTitle>Completion Rate</CardTitle>
          <div className="flex flex-col gap-3">
            <span className="text-ink text-[31px] leading-[1.5] font-semibold">{Math.round(completionRate)}%</span>
            <span className="text-muted text-sm">
              {completed.value} of {total} tasks done
            </span>
          </div>
        </div>
        <CompletionRing rate={completionRate} />
      </Card>
    </div>
  );
}
