import { z } from "zod";
import { NextResponse } from "next/server";
import { exchangeForSession } from "@/core/auth/token-exchange";

const body = z.object({
  name: z.string().min(1),
  email: z.string().min(1),
  password: z.string().min(1),
  password_confirmation: z.string().min(1),
  remember: z.boolean().optional(),
});

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  const { remember, ...fields } = parsed.data;
  return exchangeForSession("/auth/register", fields, !!remember);
}
