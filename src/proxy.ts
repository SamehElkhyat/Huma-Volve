import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route guard (cookie presence only). Real authorization is always enforced by the
 * backend: an expired/invalid token produces a 401 which signs the user out client-side.
 */
const TOKEN_COOKIE = "cs_token";
const GUEST_ONLY = ["/login", "/register", "/forgot-password", "/reset-password"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(TOKEN_COOKIE);
  const isGuestRoute = GUEST_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isCallback = pathname.startsWith("/auth/callback");

  if (!hasSession && !isGuestRoute && !isCallback) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (hasSession && isGuestRoute) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
