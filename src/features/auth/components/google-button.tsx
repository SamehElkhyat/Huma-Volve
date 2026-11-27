"use client";

import { useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/core/http/errors";
import { authApi } from "../api";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.55-5.17 3.55-8.87Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3a7.2 7.2 0 0 1-10.7-3.78H1.4v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.37 14.31a7.2 7.2 0 0 1 0-4.62v-3.1H1.4a12 12 0 0 0 0 10.82l3.97-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.4 6.59l3.97 3.1A7.15 7.15 0 0 1 12 4.75Z" />
    </svg>
  );
}

export function GoogleButton() {
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    try {
      window.location.assign(await authApi.googleAuthorizationUrl());
    } catch (e) {
      toast.error(errorMessage(e, "Google sign-in is unavailable right now."));
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={start}
      disabled={pending}
      className="border-outline text-body hover:bg-canvas flex w-full items-center justify-center gap-2.5 rounded-lg border p-4 text-base font-medium transition-colors disabled:opacity-60"
    >
      <GoogleLogo />
      Sign With Google
    </button>
  );
}
