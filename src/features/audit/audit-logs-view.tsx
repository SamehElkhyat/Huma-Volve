"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";
import { can } from "@/core/auth/permissions";
import { request } from "@/core/http/client";
import { topLevelPageEnvelope } from "@/core/http/envelope";
import { useSession } from "@/features/auth/hooks";
import { z } from "zod";
import { cn } from "@/shared/lib/cn";
import { formatDate, formatTime } from "@/shared/lib/format";
import { PageHeader } from "@/shared/layout/page-header";
import { Card } from "@/shared/ui/card";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";

const logSchema = topLevelPageEnvelope(
  z.object({
    id: z.number(),
    category: z.string().nullish(),
    action: z.string().nullish(),
    description: z.string().nullish(),
    ip_address: z.string().nullish(),
    user: z.object({ id: z.number(), name: z.string(), email: z.string().nullish() }).nullish(),
    created_at: z.string(),
  }),
);

export function AuditLogsView() {
  const session = useSession();
  const allowed = can(session.data?.roles, "audit.read");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: () => request(logSchema, { method: "GET", url: "/audit-logs", params: { per_page: 20, page } }),
    placeholderData: keepPreviousData,
    enabled: allowed,
  });

  if (session.data && !allowed)
    return (
      <Card>
        <EmptyState title="You do not have access to audit logs" />
      </Card>
    );

  return (
    <>
      <PageHeader title="Audit logs" />
      <Card className="p-4 md:p-5">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load audit logs" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No audit entries" />
        ) : (
          <ul className={cn(isFetching && "opacity-80")}>
            {data.items.map((l) => (
              <li key={l.id} className="border-line grid gap-x-4 gap-y-1 border-b py-3 first:pt-0 last:border-b-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="text-sm break-words">{l.description ?? l.action}</p>
                  <p className="text-body text-xs">
                    {[l.category, l.action].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <p className="text-secondary-700 truncate text-xs">
                  {l.user?.name ?? "System"}
                  {l.ip_address ? ` · ${l.ip_address}` : ""}
                </p>
                <p className="text-secondary-700 text-xs">
                  {formatDate(l.created_at)} {formatTime(l.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
        {data ? <Pagination meta={data.meta} disabled={isFetching} onPageChange={setPage} /> : null}
      </Card>
    </>
  );
}
