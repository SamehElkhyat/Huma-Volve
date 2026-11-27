import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportsView } from "@/features/reports/components/reports-view";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  // Export reads the clock on demand only; wrapped for consistency with other client-heavy pages.
  return (
    <Suspense>
      <ReportsView />
    </Suspense>
  );
}
