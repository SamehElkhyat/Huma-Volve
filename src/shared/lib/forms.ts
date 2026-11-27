import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { isApiError } from "@/core/http/errors";

/**
 * Maps backend 422 `errors` onto form fields. Returns true when at least one field was mapped,
 * so callers can fall back to a toast for non-field errors.
 */
export function applyApiErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fieldMap: Record<string, Path<T>> = {}): boolean {
  if (!isApiError(error)) return false;
  let mapped = false;
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const field = (fieldMap[key] ?? key) as Path<T>;
    setError(field, { type: "server", message: messages[0] });
    mapped = true;
  }
  return mapped;
}

/** Only allow same-origin relative redirects (prevents open-redirect via `?next=`). */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
