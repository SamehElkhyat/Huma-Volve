import type { Metadata } from "next";
import { Suspense } from "react";
import { MeetingsView } from "@/features/meetings/components/meetings-view";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Meetings" };

export default function MeetingsPage() {
  // The week calendar reads the clock, so it streams in behind a placeholder.
  return (
    <Suspense fallback={<Skeleton className="h-[480px] rounded-card" />}>
      <MeetingsView />
    </Suspense>
  );
}
