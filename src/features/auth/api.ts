import { z } from "zod";
import { bffRequest, request } from "@/core/http/client";
import { dataEnvelope } from "@/core/http/envelope";
import { authResponseSchema, messageResponseSchema, userSchema, type ForgotForm, type LoginForm, type RegisterForm } from "./schemas";

const meSchema = dataEnvelope(z.object({ user: userSchema }).passthrough());
const socialRedirectSchema = dataEnvelope(z.object({ authorization_url: z.url() }));

export const authApi = {
  login: (v: LoginForm) => bffRequest(authResponseSchema, { method: "POST", url: "/api/auth/login", data: v }),

  /** The design has no "confirm password" field, so the confirmation mirrors the password. */
  register: (v: RegisterForm) =>
    bffRequest(authResponseSchema, {
      method: "POST",
      url: "/api/auth/register",
      data: { name: v.name, email: v.email, password: v.password, password_confirmation: v.password, remember: v.remember },
    }),

  logout: () => bffRequest(messageResponseSchema, { method: "POST", url: "/api/auth/logout" }),

  me: async () => (await request(meSchema, { method: "GET", url: "/auth/me" })).data.user,

  forgotPassword: (v: ForgotForm) => request(messageResponseSchema, { method: "POST", url: "/auth/forgot-password", data: v }),
  verifyOtp: (v: { email: string; otp: string }) => request(messageResponseSchema, { method: "POST", url: "/auth/verify-reset-otp", data: v }),
  resetPassword: (v: { email: string; otp: string; password: string; password_confirmation: string }) =>
    request(messageResponseSchema, { method: "POST", url: "/auth/reset-password", data: v }),

  googleAuthorizationUrl: async () =>
    (await request(socialRedirectSchema, { method: "GET", url: "/auth/social/google/redirect" })).data.authorization_url,
  googleExchange: (token: string) =>
    bffRequest(authResponseSchema, { method: "POST", url: "/api/auth/social", data: { provider: "google", token } }),
};
