import { NextResponse } from "next/server";
import { apiBase } from "@/core/config/env";
import { clearToken, readToken } from "@/core/auth/session-cookie";

export async function POST() {
  const token = await readToken();
  if (token) {
    // Best effort: revoke server-side, but always clear the local session.
    await fetch(`${apiBase}/auth/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      redirect: "error",
      cache: "no-store",
    }).catch(() => undefined);
  }
  await clearToken();
  return NextResponse.json({ success: true, message: "Logged out." });
}
