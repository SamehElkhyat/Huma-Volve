"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { can } from "@/core/auth/permissions";
import { useSession } from "@/features/auth/hooks";
import { cn } from "@/shared/lib/cn";
import { formatClock } from "@/shared/lib/format";
import { PageHeader } from "@/shared/layout/page-header";
import { AvatarStack } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Select } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useMeetings } from "../hooks";
import { MEETING_STATUS_STYLE, type Meeting } from "../schemas";
import { MeetingFormDialog } from "./meeting-form-dialog";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function startOfWeek(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
  return x;
}
const DAY = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

function MeetingCard({ m, compact }: { m: Meeting; compact?: boolean }) {
  return (
    <Link href={`/meetings/${m.id}`} className={cn("border-line bg-surface hover:border-primary/40 flex flex-col gap-2 rounded-2xl border p-3 transition-colors", compact && "p-2")}>
      <span className="text-ink line-clamp-2 text-sm font-medium break-words">{m.title}</span>
      <span className="text-secondary-700 text-xs">
        {formatClock(m.start_time)} - {formatClock(m.end_time)}
      </span>
      <span className="flex items-center justify-between gap-2">
        {m.participants.length ? <AvatarStack users={m.participants} max={3} size={24} /> : <span className="text-body text-xs">No participants</span>}
        <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-medium", MEETING_STATUS_STYLE[m.status] ?? "bg-canvas text-body")}>{m.status}</span>
      </span>
    </Link>
  );
}

export function MeetingsView() {
  const session = useSession();
  const canManage = can(session.data?.roles, "meetings.manage");
  const [offset, setOffset] = useState(0);
  const [creating, setCreating] = useState(false);
  const { data, isPending, isError, error, refetch } = useMeetings({});

  const today = new Date();
  const todayIso = iso(today);
  const weekStart = addDays(startOfWeek(today), offset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekLabel = MONTH.format(days[3]);

  const byDay = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    for (const m of data?.items ?? []) {
      const key = m.meeting_date.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), m].sort((a, b) => a.start_time.localeCompare(b.start_time)));
    }
    return map;
  }, [data]);

  const weekMeetings = days.flatMap((d) => byDay.get(iso(d)) ?? []);
  const startHours = weekMeetings.map((m) => Number(m.start_time.slice(0, 2)));
  const firstHour = Math.min(9, ...startHours);
  const lastHour = Math.max(16, ...startHours);
  const hours = Array.from({ length: lastHour - firstHour + 1 }, (_, i) => firstHour + i);

  const selectValue = offset === 0 ? "0" : offset === 1 ? "1" : offset === -1 ? "-1" : String(offset);

  return (
    <>
      <PageHeader
        title="Meetings"
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)} rightIcon={<Plus className="size-4" />} className="py-3 pr-3 pl-5">
              Add Meeting
            </Button>
          ) : null
        }
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)} className="hover:bg-surface flex size-9 items-center justify-center rounded-full">
            <ChevronLeft className="size-6" />
          </button>
          <h2 className="text-ink min-w-40 text-center text-xl font-medium">{weekLabel}</h2>
          <button type="button" aria-label="Next week" onClick={() => setOffset((o) => o + 1)} className="hover:bg-surface flex size-9 items-center justify-center rounded-full">
            <ChevronRight className="size-6" />
          </button>
        </div>
        <Select aria-label="Week" value={selectValue} onChange={(e) => setOffset(Number(e.target.value))} className="text-sm">
          <option value="-1">Last Week</option>
          <option value="0">This Week</option>
          <option value="1">Next Week</option>
          {![-1, 0, 1].includes(offset) ? <option value={offset}>Week of {iso(weekStart)}</option> : null}
        </Select>
      </div>

      {isPending ? (
        <Skeleton className="h-[480px] rounded-card" aria-busy="true" />
      ) : isError ? (
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load meetings" />
        </Card>
      ) : (
        <>
          {/* Calendar grid: tablet and up */}
          <div className="hidden overflow-x-auto md:block">
            <div role="grid" aria-label={`Meetings for the week of ${iso(weekStart)}`} className="min-w-[860px]">
              <div role="row" className="border-line grid grid-cols-[72px_repeat(7,minmax(0,1fr))] border-y bg-white">
                <div role="columnheader" className="border-line flex items-center justify-center border-r p-2 text-sm font-medium">
                  Time
                </div>
                {days.map((d) => {
                  const isToday = iso(d) === todayIso;
                  return (
                    <div key={iso(d)} role="columnheader" className={cn("border-line flex flex-col items-center gap-0.5 border-r p-2 text-sm font-medium last:border-r-0", isToday && "bg-primary-soft")}>
                      <span>{isToday ? "Today" : DAY.format(d)}</span>
                      <span>{d.getDate()}</span>
                    </div>
                  );
                })}
              </div>
              {hours.map((h) => (
                <div key={h} role="row" className="border-line grid min-h-[137px] grid-cols-[72px_repeat(7,minmax(0,1fr))] border-b bg-white">
                  <div role="rowheader" className="border-line flex items-center justify-center border-r text-sm font-medium">
                    {h}:00
                  </div>
                  {days.map((d) => {
                    const here = (byDay.get(iso(d)) ?? []).filter((m) => Number(m.start_time.slice(0, 2)) === h);
                    return (
                      <div key={iso(d)} role="gridcell" className={cn("border-line flex flex-col justify-center gap-2 border-r p-2 last:border-r-0", iso(d) === todayIso && "bg-primary-soft/60")}>
                        {here.map((m) => (
                          <MeetingCard key={m.id} m={m} compact />
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Agenda: phones */}
          <div className="flex flex-col gap-5 md:hidden">
            {weekMeetings.length === 0 ? (
              <Card>
                <EmptyState title="No meetings this week" description={canManage ? "Use Add Meeting to schedule one." : undefined} />
              </Card>
            ) : (
              days
                .filter((d) => (byDay.get(iso(d)) ?? []).length > 0)
                .map((d) => (
                  <section key={iso(d)} aria-label={`${DAY.format(d)} ${d.getDate()}`}>
                    <h3 className={cn("mb-2 text-sm font-medium", iso(d) === todayIso && "text-primary")}>
                      {iso(d) === todayIso ? "Today" : DAY.format(d)}, {d.getDate()}
                    </h3>
                    <div className="flex flex-col gap-3">
                      {(byDay.get(iso(d)) ?? []).map((m) => (
                        <MeetingCard key={m.id} m={m} />
                      ))}
                    </div>
                  </section>
                ))
            )}
          </div>
          {weekMeetings.length === 0 ? <p className="text-body mt-4 hidden text-center text-sm md:block">No meetings scheduled for this week.</p> : null}
        </>
      )}
      <MeetingFormDialog open={creating} onOpenChange={setCreating} defaultDate={todayIso} />
    </>
  );
}
