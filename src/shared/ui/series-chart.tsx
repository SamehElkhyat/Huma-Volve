"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface Series {
  key: string;
  label: string;
  color: string;
}

interface Props {
  kind: "line" | "bar";
  data: Record<string, string | number | boolean>[];
  xKey: string;
  series: Series[];
  height?: number;
  ariaLabel: string;
}

const axis = { fontSize: 12, fill: "var(--color-body)" } as const;
const tooltip = { borderRadius: 12, border: "1px solid var(--color-line)", fontSize: 12, boxShadow: "0 4px 16px rgb(0 0 0 / 0.08)" } as const;

/** Small configurable line/bar chart used by the Reports screen. */
export function SeriesChart({ kind, data, xKey, series, height = 220, ariaLabel }: Props) {
  const common = (
    <>
      <CartesianGrid stroke="var(--color-line)" vertical={false} />
      <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={axis} interval="preserveStartEnd" />
      <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={40} tick={axis} />
      <Tooltip cursor={{ fill: "var(--color-canvas)" }} contentStyle={tooltip} />
    </>
  );
  return (
    <div className="w-full" style={{ height }} role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === "bar" ? (
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
            {common}
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={28} />
            ))}
          </BarChart>
        ) : (
          <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            {common}
            {series.map((s) => (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export function SeriesLegend({ series }: { series: Series[] }) {
  return (
    <ul className="text-secondary hidden items-center gap-4 text-xs font-medium sm:flex">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
          {s.label}
        </li>
      ))}
    </ul>
  );
}
