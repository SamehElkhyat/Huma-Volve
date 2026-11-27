import { apiBase } from "@/core/config/env";
import { TOKEN_COOKIE } from "@/core/auth/session-cookie";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Backend-for-frontend proxy.
 *  - Upstream origin is fixed by config; the caller only chooses a path under `/api/v1`.
 *  - Only the headers the backend needs are forwarded (never the browser's Cookie header).
 *  - The bearer token is read from the httpOnly cookie and attached here.
 *  - A 401 from the backend clears the cookie so the client is signed out consistently.
 */

const SAFE_SEGMENT = /^[A-Za-z0-9._~@:%-]+$/;
const FORWARD_REQUEST_HEADERS = ["content-type", "accept-language"];
const FORWARD_RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control"];

type Ctx = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, { params }: Ctx): Promise<Response> {
  const { path } = await params;
  if (!path.length || path.some((s) => s === ".." || s === "." || !SAFE_SEGMENT.test(s))) {
    return NextResponse.json({ success: false, message: "Invalid path." }, { status: 400 });
  }

  const url = new URL(`${apiBase}/${path.join("/")}`);
  url.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const v = request.headers.get(name);
    if (v) headers.set(name, v);
  }
  // Laravel answers unauthenticated non-JSON requests with a redirect to a missing `login` route (HTTP 500).
  headers.set("accept", "application/json");
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(request.method);

  const send = () =>
    fetch(url, {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      // @ts-expect-error `duplex` is required by undici for streamed bodies but missing from lib.dom types.
      duplex: hasBody ? "half" : undefined,
      redirect: "error",
      cache: "no-store",
    });

  let upstream: Response;
  try {
    // Idempotent reads get one retry: the shared backend occasionally resets a keep-alive socket.
    upstream = await send().catch((e: unknown) => (hasBody ? Promise.reject(e) : send()));
  } catch {
    return NextResponse.json({ success: false, message: "Backend is unreachable." }, { status: 502 });
  }

  const out = new Headers();
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const v = upstream.headers.get(name);
    if (v) out.set(name, v);
  }
  const response = new NextResponse(upstream.body, { status: upstream.status, headers: out });
  if (upstream.status === 401 && token) response.cookies.delete(TOKEN_COOKIE);
  return response;
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
