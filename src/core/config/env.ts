import "server-only";
import { z } from "zod";

const schema = z.object({
  /** Origin of the CollabSpace backend. Server-only: the browser never talks to it directly. */
  API_ORIGIN: z.url().default("https://collabspace.huma-volve.com"),
  API_PREFIX: z.string().startsWith("/").default("/api/v1"),
});

export const env = schema.parse({
  API_ORIGIN: process.env.API_ORIGIN || undefined,
  API_PREFIX: process.env.API_PREFIX || undefined,
});

export const apiBase = `${env.API_ORIGIN.replace(/\/$/, "")}${env.API_PREFIX}`;
