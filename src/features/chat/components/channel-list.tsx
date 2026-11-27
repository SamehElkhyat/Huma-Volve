"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useProjects } from "@/features/projects/hooks";
import { cn } from "@/shared/lib/cn";
import { Avatar } from "@/shared/ui/avatar";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useUnreadCounts } from "../hooks";

export function ChannelList({ selectedId, onSelect }: { selectedId: number | null; onSelect: (id: number, name: string) => void }) {
  const { data, isPending, isError, error, refetch } = useProjects({ per_page: 100 });
  const [searching, setSearching] = useState(false);
  const [term, setTerm] = useState("");
  const projects = useMemo(() => {
    const items = data?.items ?? [];
    const n = term.trim().toLowerCase();
    return n ? items.filter((p) => p.name.toLowerCase().includes(n)) : items;
  }, [data, term]);
  const unread = useUnreadCounts(projects.map((p) => p.id));

  return (
    <aside aria-label="Project chats" className="bg-surface flex max-h-[calc(100dvh-9rem)] min-h-[480px] min-w-0 flex-col gap-4 rounded-2xl p-4 xl:h-[888px] xl:max-h-none">
      <div className="flex h-12 items-center justify-between gap-2">
        {searching ? (
          <input autoFocus value={term} onChange={(e) => setTerm(e.target.value)} type="search" placeholder="Search chats" aria-label="Search chats" className="bg-canvas h-10 min-w-0 flex-1 rounded-full px-4 text-sm outline-none focus:ring-1 focus:ring-primary" />
        ) : (
          <h1 className="text-[#222] text-3xl leading-9 font-semibold sm:text-[49px]">Chats</h1>
        )}
        <button
          type="button"
          aria-label={searching ? "Close search" : "Search chats"}
          onClick={() => {
            setSearching((s) => !s);
            setTerm("");
          }}
          className="hover:bg-canvas flex size-10 shrink-0 items-center justify-center rounded-full"
        >
          {searching ? <X className="size-6" /> : <Search className="size-6" />}
        </button>
      </div>
      <h2 className="text-ink text-xl font-semibold sm:text-[31px]">Project Chats</h2>
      <hr className="border-[#818181]" />
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        {isPending ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load chats" />
        ) : projects.length === 0 ? (
          <EmptyState title={term ? "No chats match" : "No project chats"} description={term ? undefined : "Chats appear here for the projects you belong to."} />
        ) : (
          <ul className="flex flex-col gap-2">
            {projects.map((p) => {
              const active = p.id === selectedId;
              const count = unread[p.id] ?? 0;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(p.id, p.name)}
                    aria-current={active ? "true" : undefined}
                    className={cn("hover:bg-canvas flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors", active && "bg-primary-soft")}
                  >
                    <Avatar name={p.name} size={48} className="bg-violet-soft" />
                    <span className="min-w-0 flex-1">
                      <span className="text-[#222] block truncate text-lg font-medium">{p.name}</span>
                      <span className="text-[#828282] block truncate text-sm">Public Channel · {p.teams.length} {p.teams.length === 1 ? "team" : "teams"}</span>
                    </span>
                    {count > 0 ? (
                      <span className="bg-primary flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-medium text-white" aria-label={`${count} unread messages`}>
                        {count > 99 ? "99+" : count}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
