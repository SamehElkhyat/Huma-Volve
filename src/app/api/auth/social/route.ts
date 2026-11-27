import { z } from "zod";
import { NextResponse } from "next/server";
import { exchangeForSession } from "@/core/auth/token-exchange";

const body = z.object({
  provider: z.enum(["google", "facebook", "linkedin"]),
  token: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  return exchangeForSession(`/auth/social/${parsed.data.provider}/callback`, { token: parsed.data.token }, true);
}
