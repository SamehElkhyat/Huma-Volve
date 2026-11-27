import type { Metadata } from "next";
import { FilesPanel } from "@/features/files/components/files-panel";
import { PageHeader } from "@/shared/layout/page-header";

export const metadata: Metadata = { title: "Files" };

export default function FilesPage() {
  return (
    <>
      <PageHeader title="Files" />
      <FilesPanel />
    </>
  );
}
