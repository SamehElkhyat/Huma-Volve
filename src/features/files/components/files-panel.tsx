"use client";

import { Download, Search, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { formatDate } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { FileIcon } from "@/shared/ui/file-icon";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useDeleteFile, useFiles, useUploadFile } from "../hooks";
import { downloadUrl, MAX_UPLOAD_BYTES, type FileItem } from "../schemas";

interface FilesPanelProps {
  /** Scope to one project (also the upload target). Omit for the workspace-wide list. */
  projectId?: number;
  taskId?: number;
}

export function FilesPanel({ projectId, taskId }: FilesPanelProps) {
  const session = useSession();
  const isManager = can(session.data?.roles, "projects.manage");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const { data, isPending, isError, error, refetch, isFetching } = useFiles({ page, project_id: projectId, task_id: taskId, search: term || undefined });
  const upload = useUploadFile();
  const remove = useDeleteFile();
  const [deleting, setDeleting] = useState<FileItem | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const canUpload = projectId !== undefined || taskId !== undefined;

  async function onPick(files: FileList | null) {
    const file = files?.[0];
    if (input.current) input.current.value = "";
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("File is larger than the 20 MB limit.");
      return;
    }
    try {
      await upload.mutateAsync({ file, target: taskId !== undefined ? { task_id: taskId } : { project_id: projectId } });
      toast.success(`${file.name} uploaded`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("File deleted");
      setDeleting(null);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setTerm(search.trim());
          }}
          className="border-line bg-surface flex h-10 w-full items-center gap-1 rounded-full border py-1 pr-1 pl-4 sm:w-[326px] focus-within:ring-1 focus-within:ring-primary"
        >
          <Search className="size-5 shrink-0" aria-hidden />
          <input value={search} onChange={(e) => setSearch(e.target.value)} type="search" placeholder="Search files" aria-label="Search files" className="font-rubik min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        {canUpload ? (
          <>
            <input ref={input} type="file" className="sr-only" tabIndex={-1} aria-label="Choose a file to upload" onChange={(e) => onPick(e.target.files)} />
            <Button onClick={() => input.current?.click()} loading={upload.isPending} leftIcon={<Upload className="size-4" />}>
              Upload file
            </Button>
          </>
        ) : null}
      </div>

      <Card className="p-4 md:p-5">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load files" />
        ) : data.items.length === 0 ? (
          <EmptyState title={term ? "No files match your search" : "No files yet"} description={canUpload && !term ? "Upload a file to share it with the project." : undefined} />
        ) : (
          <ul className={isFetching ? "opacity-80" : undefined}>
            {data.items.map((f) => {
              const canDelete = isManager || f.uploaded_by_id === session.data?.id;
              return (
                <li key={f.id} className="border-line flex items-center gap-3 border-b py-3 first:pt-0 last:border-b-0">
                  <FileIcon name={f.name} mime={f.mime_type} className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="text-secondary truncate text-sm">{f.name}</p>
                    <p className="text-secondary-700 truncate text-xs">
                      {f.file_size_formatted} · By {f.uploader?.name ?? "Unknown"} · {formatDate(f.created_at)}
                      {projectId === undefined && f.project ? ` · ${f.project.name}` : ""}
                    </p>
                  </div>
                  <a href={downloadUrl(f.id)} download={f.name} aria-label={`Download ${f.name}`} className="text-ink hover:bg-canvas flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Download className="size-5" />
                  </a>
                  {canDelete ? (
                    <button type="button" onClick={() => setDeleting(f)} aria-label={`Delete ${f.name}`} className="text-body hover:text-danger hover:bg-danger-soft flex size-9 shrink-0 items-center justify-center rounded-full">
                      <Trash2 className="size-5" />
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} /> : null}
      </Card>

      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} title="Delete file?" description={<><strong>{deleting?.name}</strong> will be permanently removed.</>} loading={remove.isPending} onConfirm={confirmDelete} />
    </div>
  );
}
