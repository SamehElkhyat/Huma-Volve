import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MeetingDetailView } from "@/features/meetings/components/meeting-detail-view";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata: Metadata = { title: "Meeting" };

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) notFound();
  return <MeetingDetailView id={num} />;
}

export default function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Detail params={params} />
    </Suspense>
  );
}
