"use client";

import { Card, CardTitle } from "@/shared/ui/card";
import { MonthlyFlowChart, MonthlyLegend } from "@/shared/ui/monthly-chart";
import { Select } from "@/shared/ui/select";
import type { Dashboard } from "../schemas";

interface Props {
  data: Dashboard["project_overview"]["data"];
  year: number;
  currentYear: number;
  onYearChange: (year: number) => void;
}

/** "Project overview" monthly flow — real per-month task counts from `/dashboard`. */
export function OverviewChart({ data, year, currentYear, onYearChange }: Props) {
  const years = [currentYear, currentYear - 1, currentYear - 2];
  return (
    <Card className="flex min-w-0 flex-col gap-5 xl:min-h-[285px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>Project overview</CardTitle>
        <div className="flex items-center gap-5">
          <MonthlyLegend />
          <Select variant="pill" aria-label="Year" value={year} onChange={(e) => onYearChange(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y === currentYear ? "This Year" : y}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <MonthlyFlowChart data={data} ariaLabel={`Tasks created and completed per month in ${year}`} />
    </Card>
  );
}
