"use client";

import { useEffect } from "react";
import { Button } from "@/shared/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") console.error(error);
  }, [error]);
  return (
    <main className="bg-canvas flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center" role="alert">
      <h1 className="text-heading text-2xl font-semibold">Something went wrong</h1>
      <p className="text-body max-w-sm text-sm">An unexpected error occurred. You can try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
