import "server-only";
import { cookies } from "next/headers";

/** httpOnly cookie that holds the Sanctum bearer token. JS in the browser can never read it. */
export const TOKEN_COOKIE = "cs_token";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function readToken(): Promise<string | undefined> {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

export async function writeToken(token: string, remember: boolean): Promise<void> {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: THIRTY_DAYS } : {}),
  });
}

export async function clearToken(): Promise<void> {
  (await cookies()).delete(TOKEN_COOKIE);
}
