"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { useMyFiles } from "@/features/profile/hooks";
import { formatDate } from "@/shared/lib/format";
import { Card } from "@/shared/ui/card";
import { FileIcon } from "@/shared/ui/file-icon";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { downloadUrl } from "../schemas";

/** Read-only list of the files the signed-in user uploaded (`/auth/profile/files`). */
export function FilesPanelStatic() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useMyFiles(page);
  return (
    <Card className="p-4 md:p-5">
      {isPending ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load your files" />
      ) : data.items.length === 0 ? (
        <EmptyState title="You have not uploaded any files" />
      ) : (
        <ul className={isFetching ? "opacity-80" : undefined}>
          {data.items.map((f) => (
            <li key={f.id} className="border-line flex items-center gap-3 border-b py-3 first:pt-0 last:border-b-0">
              <FileIcon name={f.name} mime={f.mime_type} className="size-10" />
              <div className="min-w-0 flex-1">
                <p className="text-secondary truncate text-sm">{f.name}</p>
                <p className="text-secondary-700 truncate text-xs">
                  {f.file_size_formatted} · {formatDate(f.created_at)}
                  {f.project ? ` · ${f.project.name}` : ""}
                </p>
              </div>
              <a href={downloadUrl(f.id)} download={f.name} aria-label={`Download ${f.name}`} className="text-ink hover:bg-canvas flex size-9 shrink-0 items-center justify-center rounded-full">
                <Download className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} /> : null}
    </Card>
  );
}
