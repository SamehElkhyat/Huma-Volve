"use client";

import { useState } from "react";
import { toast } from "sonner";
import { can } from "@/core/auth/permissions";
import { errorMessage } from "@/core/http/errors";
import { useSession } from "@/features/auth/hooks";
import { PageHeader } from "@/shared/layout/page-header";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { EmptyState, ErrorState } from "@/shared/ui/states";
import { useAiSettings, useUpdateAiSettings } from "../hooks";
import type { AiSetting } from "../schemas";

type Draft = Record<string, string | boolean | number | string[]>;

export function AiSettingsView() {
  const session = useSession();
  const roles = session.data?.roles;
  const allowed = can(roles, "ai.settings.read");
  const canEdit = can(roles, "ai.settings.write");
  const { data, isPending, isError, error, refetch } = useAiSettings();
  const save = useUpdateAiSettings();
  const [draft, setDraft] = useState<Draft>({});

  if (session.data && !allowed)
    return (
      <Card>
        <EmptyState title="You do not have access to AI settings" />
      </Card>
    );

  const value = (s: AiSetting) => draft[s.key] ?? s.value ?? "";
  const dirty = Object.keys(draft).length > 0;

  async function submit() {
    try {
      await save.mutateAsync(Object.entries(draft).map(([key, v]) => ({ key, value: v })));
      toast.success("AI settings saved");
      setDraft({});
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader
        title="AI settings"
        actions={
          canEdit ? (
            <Button onClick={submit} loading={save.isPending} disabled={!dirty}>
              Save changes
            </Button>
          ) : null
        }
      />
      <Card className="p-4 md:p-5">
        {isPending ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load AI settings" />
        ) : data.length === 0 ? (
          <EmptyState title="No AI settings" />
        ) : (
          <ul>
            {data.map((s) => {
              const v = value(s);
              return (
                <li key={s.key} className="border-line flex flex-wrap items-center justify-between gap-3 border-b py-4 first:pt-0 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{s.key}</p>
                    {s.description ? <p className="text-body text-xs">{s.description}</p> : null}
                  </div>
                  {typeof s.value === "boolean" ? (
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" role="switch" className="accent-primary size-5" checked={!!v} disabled={!canEdit} onChange={(e) => setDraft((d) => ({ ...d, [s.key]: e.target.checked }))} />
                      {v ? "Enabled" : "Disabled"}
                    </label>
                  ) : Array.isArray(s.value) ? (
                    <input
                      aria-label={`${s.key} (comma separated)`}
                      value={(Array.isArray(v) ? v : []).join(", ")}
                      readOnly={!canEdit}
                      onChange={(e) => setDraft((d) => ({ ...d, [s.key]: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))}
                      className="border-outline bg-field h-10 w-full rounded-full border px-4 text-sm outline-none focus:border-primary sm:w-96"
                    />
                  ) : (
                    <input
                      aria-label={s.key}
                      value={String(v)}
                      readOnly={!canEdit}
                      onChange={(e) => setDraft((d) => ({ ...d, [s.key]: e.target.value }))}
                      className="border-outline bg-field h-10 w-full rounded-full border px-4 text-sm outline-none focus:border-primary sm:w-64"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!canEdit && data ? <p className="text-body mt-4 text-xs">Only administrators can change these settings.</p> : null}
      </Card>
    </>
  );
}
