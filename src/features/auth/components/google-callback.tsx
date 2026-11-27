"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { errorMessage } from "@/core/http/errors";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api";
import { sessionKey } from "../hooks";

/**
 * Finishes Google sign-in. The backend callback expects `{ token }`, so we forward whichever of
 * `token` / `access_token` / `code` the provider redirect carries and let the backend decide.
 */
export function GoogleCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const token = params.get("token") ?? params.get("access_token") ?? params.get("code");
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const error = token ? exchangeError : "Google did not return a sign-in token.";
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    authApi
      .googleExchange(token)
      .then((res) => {
        qc.setQueryData(sessionKey, res.data.user);
        router.replace("/dashboard");
      })
      .catch((e: unknown) => setExchangeError(errorMessage(e, "Google sign-in failed.")));
  }, [token, qc, router]);

  return (
    <div className="bg-surface shadow-auth flex w-full max-w-[601px] flex-col items-center gap-4 rounded-3xl p-10 text-center">
      {error ? (
        <>
          <p role="alert" className="text-danger">{error}</p>
          <Link href="/login" className="text-link font-bold">
            Back to sign in
          </Link>
        </>
      ) : (
        <>
          <Loader2 className="text-primary size-8 animate-spin" aria-hidden />
          <p className="text-body">Signing you in with Google…</p>
        </>
      )}
    </div>
  );
}
