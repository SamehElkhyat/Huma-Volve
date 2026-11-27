import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectsListView } from "@/features/projects/components/projects-list-view";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <Suspense>
      <ProjectsListView />
    </Suspense>
  );
}
