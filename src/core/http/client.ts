import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import type { z } from "zod";
import { ApiError, type FieldErrors } from "./errors";

/**
 * Browser-side HTTP client. It never sees the bearer token: requests go to the Next.js BFF
 * (`/api/proxy/*`) which attaches the token from an httpOnly cookie and forwards to the backend.
 */
export const http = axios.create({
  baseURL: "/api/proxy",
  headers: { Accept: "application/json" },
  timeout: 30_000,
});

type UnauthorizedListener = () => void;
let unauthorizedListener: UnauthorizedListener | null = null;

/** Registered once by the app providers so the HTTP layer stays UI-agnostic. */
export function onUnauthorized(listener: UnauthorizedListener | null) {
  unauthorizedListener = listener;
}

interface ErrorBody {
  message?: string;
  errors?: FieldErrors;
}

/** Endpoints where a 401 is an expected "wrong credentials/code" answer, not an expired session. */
const PUBLIC_PATHS = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/verify-reset-otp", "/auth/reset-password"];

http.interceptors.response.use(
  (res) => res,
  (err: unknown) => {
    if (axios.isAxiosError(err)) {
      const e = err as AxiosError<ErrorBody>;
      const status = e.response?.status ?? 0;
      const url = e.config?.url ?? "";
      if (status === 401 && !PUBLIC_PATHS.some((p) => url.includes(p))) unauthorizedListener?.();
      const body = e.response?.data;
      const fallback = status === 0 ? "Cannot reach the server." : e.message;
      return Promise.reject(new ApiError(body?.message || fallback, status, body?.errors ?? {}));
    }
    return Promise.reject(err);
  },
);

async function parse<S extends z.ZodType>(schema: S, raw: unknown, url: string): Promise<z.infer<S>> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    if (process.env.NODE_ENV !== "production") console.error(`[api] unexpected response shape for ${url}`, result.error.issues);
    throw new ApiError("The server returned an unexpected response.", 502);
  }
  return result.data;
}

export async function request<S extends z.ZodType>(
  schema: S,
  config: AxiosRequestConfig,
): Promise<z.infer<S>> {
  const res = await http.request({ ...config });
  return parse(schema, res.data, config.url ?? "");
}

/** Drops undefined/empty values so optional filters don't become `?search=`. */
export function cleanParams<T extends Record<string, unknown>>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ) as Partial<T>;
}

/** Calls the Next.js BFF auth routes (`/api/auth/*`) instead of the generic proxy. */
export async function bffRequest<S extends z.ZodType>(schema: S, config: AxiosRequestConfig): Promise<z.infer<S>> {
  const res = await http.request({ ...config, baseURL: "" });
  return parse(schema, res.data, config.url ?? "");
}
