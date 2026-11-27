import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/core/http/envelope";
import { Button } from "./button";

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ meta, onPageChange, disabled }: PaginationProps) {
  if (meta.lastPage <= 1) return null;
  const { currentPage, lastPage, total } = meta;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-body text-sm">
        Page {currentPage} of {lastPage} · {total} total
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={disabled || currentPage <= 1} onClick={() => onPageChange(currentPage - 1)} leftIcon={<ChevronLeft className="size-4" />}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={disabled || currentPage >= lastPage} onClick={() => onPageChange(currentPage + 1)} rightIcon={<ChevronRight className="size-4" />}>
          Next
        </Button>
      </div>
    </nav>
  );
}
