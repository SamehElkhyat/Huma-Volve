import { File, FileCode2, FileImage, FileSpreadsheet, FileText, FileArchive } from "lucide-react";
import { cn } from "@/shared/lib/cn";

type Kind = "pdf" | "image" | "code" | "sheet" | "archive" | "doc";

function kindOf(name: string, mime?: string | null): Kind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (mime?.includes("pdf") || ext === "pdf") return "pdf";
  if (mime?.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) return "image";
  if (["js", "jsx", "ts", "tsx", "sql", "json", "html", "css", "php", "py"].includes(ext)) return "code";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "archive";
  return "doc";
}

const STYLES: Record<Kind, { Icon: typeof File; className: string }> = {
  pdf: { Icon: FileText, className: "text-danger bg-danger-soft" },
  image: { Icon: FileImage, className: "text-primary bg-primary-soft" },
  code: { Icon: FileCode2, className: "text-pink bg-pink-soft" },
  sheet: { Icon: FileSpreadsheet, className: "text-success bg-success-soft" },
  archive: { Icon: FileArchive, className: "text-warning bg-warning-soft" },
  doc: { Icon: File, className: "text-secondary-700 bg-canvas" },
};

export function FileIcon({ name, mime, className }: { name: string; mime?: string | null; className?: string }) {
  const { Icon, className: tone } = STYLES[kindOf(name, mime)];
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tone, className)} aria-hidden>
      <Icon className="size-5" />
    </span>
  );
}
