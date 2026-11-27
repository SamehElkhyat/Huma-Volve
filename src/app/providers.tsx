"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { onUnauthorized } from "@/core/http/client";
import { ApiError } from "@/core/http/errors";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Never retry client errors (auth/validation/permission/not-found); retry flaky network/5xx once.
        retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 1,
      },
    },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  const router = useRouter();

  // Expired/invalid token anywhere → drop cached data and return to the login screen.
  useEffect(() => {
    onUnauthorized(() => {
      // Read at event time (not render time) so the root layout stays prerenderable.
      const here = window.location.pathname + window.location.search;
      if (/^\/(login|register|forgot-password|reset-password)/.test(here)) return;
      client.clear();
      router.replace(`/login?next=${encodeURIComponent(here)}`);
    });
    return () => onUnauthorized(null);
  }, [client, router]);

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </QueryClientProvider>
  );
}
