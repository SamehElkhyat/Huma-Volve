"use client";

import { MessageSquare } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useProjects } from "@/features/projects/hooks";
import { cn } from "@/shared/lib/cn";
import { ChannelList } from "./channel-list";
import { Conversation } from "./conversation";

/** Two panes from `lg` up (415 + 864 in Figma); a single pane with a back button below that. */
export function ChatsView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const raw = Number(sp.get("project"));
  const selectedId = Number.isInteger(raw) && raw > 0 ? raw : null;
  const projects = useProjects({ per_page: 100 });
  const selected = projects.data?.items.find((p) => p.id === selectedId);
  const name = selected?.name ?? (selectedId ? `Project #${selectedId}` : "");

  function select(id: number) {
    router.push(`${pathname}?project=${id}`, { scroll: false });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(320px,415fr)_minmax(0,864fr)]">
      <div className={cn("min-w-0", selectedId && "hidden lg:block")}>
        <ChannelList selectedId={selectedId} onSelect={select} />
      </div>
      <div className={cn("min-w-0", !selectedId && "hidden lg:block")}>
        {selectedId ? (
          <Conversation key={selectedId} projectId={selectedId} projectName={name} onBack={() => router.push(pathname, { scroll: false })} />
        ) : (
          <div className="flex min-h-[480px] flex-col items-center justify-center gap-4 xl:h-[888px]">
            <span className="bg-surface text-body flex size-16 items-center justify-center rounded-full">
              <MessageSquare className="size-8" />
            </span>
            <p className="text-ink text-2xl sm:text-[32px]">Select Chat</p>
          </div>
        )}
      </div>
    </div>
  );
}
