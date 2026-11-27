"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface MonthlyPoint {
  label: string;
  created_tasks: number;
  completed_tasks: number;
}

export const MONTHLY_SERIES = [
  { key: "created_tasks", label: "Created", color: "var(--color-primary)" },
  { key: "completed_tasks", label: "Completed", color: "var(--color-success)" },
] as const;

export function MonthlyLegend() {
  return (
    <ul className="text-secondary hidden items-center gap-4 text-xs font-medium sm:flex">
      {MONTHLY_SERIES.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/** Two-series monthly line chart shared by the dashboard, project overview and reports. */
export function MonthlyFlowChart({ data, height = 221, ariaLabel }: { data: MonthlyPoint[]; height?: number; ariaLabel: string }) {
  const points = data.map((m) => ({ ...m, month: m.label.split(" ")[0] }));
  return (
    <div className="w-full" style={{ height }} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--color-line)" vertical strokeWidth={1} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--color-body)" }} interval="preserveStartEnd" />
          <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={44} tick={{ fontSize: 12, fill: "var(--color-body)" }} />
          <Tooltip
            cursor={{ stroke: "var(--color-outline)" }}
            contentStyle={{ borderRadius: 12, border: "1px solid var(--color-line)", fontSize: 12, boxShadow: "0 4px 16px rgb(0 0 0 / 0.08)" }}
            labelFormatter={(_, p) => p?.[0]?.payload?.label ?? ""}
          />
          {MONTHLY_SERIES.map((s) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
