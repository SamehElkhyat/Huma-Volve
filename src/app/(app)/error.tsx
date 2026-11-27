"use client";

import { Card } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/states";

export default function SectionError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Card>
      <ErrorState error={error} onRetry={reset} title="This page hit an unexpected error" />
    </Card>
  );
}
