"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "./api";

export const sessionKey = ["session"] as const;

/** Current user. 401 is handled globally (sign-out + redirect), so no retries here. */
export function useSession() {
  return useQuery({ queryKey: sessionKey, queryFn: authApi.me, staleTime: 5 * 60_000, retry: false });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (res) => qc.setQueryData(sessionKey, res.data.user),
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (res) => qc.setQueryData(sessionKey, res.data.user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => qc.clear(),
  });
}

export const useForgotPassword = () => useMutation({ mutationFn: authApi.forgotPassword });
export const useVerifyOtp = () => useMutation({ mutationFn: authApi.verifyOtp });
export const useResetPassword = () => useMutation({ mutationFn: authApi.resetPassword });
