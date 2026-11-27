const dateFmt = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }); // 2025-12-12 (Figma format)
const longDateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

function toDate(v: string | Date | null | undefined): Date | null {
  if (!v) return null;
  const d = typeof v === "string" ? new Date(v) : v;
  return Number.isNaN(d.getTime()) ? null : d;
}

/** `2025-12-12`, the format used in Figma tables. */
export function formatDate(v: string | Date | null | undefined, fallback = "—"): string {
  const d = toDate(v);
  return d ? dateFmt.format(d) : fallback;
}

export function formatLongDate(v: string | Date | null | undefined, fallback = "—"): string {
  const d = toDate(v);
  return d ? longDateFmt.format(d) : fallback;
}

export function formatTime(v: string | Date | null | undefined, fallback = ""): string {
  const d = toDate(v);
  return d ? timeFmt.format(d) : fallback;
}

/** `14:00:00` -> `2:00 PM` */
export function formatClock(hms: string | null | undefined): string {
  if (!hms) return "";
  const [h, m] = hms.split(":").map(Number);
  if (Number.isNaN(h)) return hms;
  return timeFmt.format(new Date(2000, 0, 1, h, m ?? 0));
}

export function formatRelative(v: string | Date | null | undefined): string {
  const d = toDate(v);
  if (!d) return "";
  const diff = (Date.now() - d.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [[60, "second"], [3600, "minute"], [86400, "hour"], [604800, "day"], [2629800, "week"], [31557600, "month"]];
  let unitSeconds = 1;
  for (const [limit, unit] of steps) {
    if (Math.abs(diff) < limit) return rtf.format(-Math.round(diff / unitSeconds), unit);
    unitSeconds = limit;
  }
  return rtf.format(-Math.round(diff / 31557600), "year");
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

/** `Today` / `Tomorrow` / `Dec 12` for meeting chips. Expects `YYYY-MM-DD`. */
export function formatDayChip(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - startOfToday.getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d);
}

/** `due today` / `due Dec 18` / `overdue` helper for task rows. */
export function formatDue(date: string | null | undefined): string {
  if (!date) return "no due date";
  const d = new Date(`${date.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "no due date";
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - startOfToday.getTime()) / 86_400_000);
  if (diff === 0) return "due today";
  return `due ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d)}`;
}
