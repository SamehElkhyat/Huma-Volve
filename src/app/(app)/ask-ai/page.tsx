import type { Metadata } from "next";
import { Suspense } from "react";
import { AskAiView } from "@/features/ai/components/ask-ai-view";

export const metadata: Metadata = { title: "Ask AI" };

export default function AskAiPage() {
  return (
    <Suspense>
      <AskAiView />
    </Suspense>
  );
}
