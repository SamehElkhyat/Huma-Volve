import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiBase } from "@/core/config/env";
import { writeToken } from "./session-cookie";

const tokenResponse = z.object({
  data: z.object({ token: z.string().min(1) }).passthrough(),
});

/**
 * Calls a backend endpoint that returns `{ data: { user, token } }`, stores the token in the
 * httpOnly cookie and returns the same payload **without** the token to the browser.
 * Backend validation errors (422 etc.) are passed through unchanged.
 */
export async function exchangeForSession(path: string, body: unknown, remember: boolean): Promise<NextResponse> {
  let upstream: Response;
  try {
    upstream = await fetch(`${apiBase}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      redirect: "error",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ success: false, message: "Backend is unreachable." }, { status: 502 });
  }

  const json: unknown = await upstream.json().catch(() => null);
  if (!upstream.ok || json === null) {
    return NextResponse.json(json ?? { success: false, message: "Unexpected backend response." }, {
      status: upstream.ok ? 502 : upstream.status,
    });
  }

  const parsed = tokenResponse.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Backend did not return a token." }, { status: 502 });
  }

  await writeToken(parsed.data.data.token, remember);
  const { token: _token, ...safeData } = parsed.data.data;
  void _token;
  return NextResponse.json({ ...(json as object), data: safeData });
}
