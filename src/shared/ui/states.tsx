import { AlertTriangle, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { errorMessage } from "@/core/http/errors";
import { Button } from "./button";

export function EmptyState({ title, description, action, icon }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="bg-canvas text-body flex size-12 items-center justify-center rounded-full [&>svg]:size-6">{icon ?? <Inbox />}</span>
      <p className="text-heading text-base font-medium">{title}</p>
      {description ? <p className="text-body max-w-sm text-sm">{description}</p> : null}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Couldn't load this" }: { error: unknown; onRetry?: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="bg-danger/10 text-danger flex size-12 items-center justify-center rounded-full">
        <AlertTriangle className="size-6" />
      </span>
      <p className="text-heading text-base font-medium">{title}</p>
      <p className="text-body max-w-sm text-sm">{errorMessage(error)}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
