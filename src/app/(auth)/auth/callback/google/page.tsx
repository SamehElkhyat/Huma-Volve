import type { Metadata } from "next";
import { Suspense } from "react";
import { GoogleCallback } from "@/features/auth/components/google-callback";

export const metadata: Metadata = { title: "Signing in" };

export default function GoogleCallbackPage() {
  return (
    <Suspense>
      <GoogleCallback />
    </Suspense>
  );
}
