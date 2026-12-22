import { z } from "zod";

const booleanStringSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_PIX_POLL_INTERVAL_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(60000)
    .default(5000),
});

export const serverEnvSchema = clientEnvSchema.extend({
  API_BASE_URL: z.string().url(),
  AUTH_COOKIE_SECURE: booleanStringSchema.default("false"),
  API_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(10000),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseClientEnv(
  input: Record<string, string | undefined>,
): ClientEnv {
  return clientEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_PIX_POLL_INTERVAL_MS: input.NEXT_PUBLIC_PIX_POLL_INTERVAL_MS,
  });
}

export function parseServerEnv(
  input: Record<string, string | undefined>,
): ServerEnv {
  return serverEnvSchema.parse({
    API_BASE_URL: input.API_BASE_URL,
    NEXT_PUBLIC_APP_URL: input.NEXT_PUBLIC_APP_URL,
    AUTH_COOKIE_SECURE: input.AUTH_COOKIE_SECURE,
    API_TIMEOUT_MS: input.API_TIMEOUT_MS,
    NEXT_PUBLIC_PIX_POLL_INTERVAL_MS: input.NEXT_PUBLIC_PIX_POLL_INTERVAL_MS,
  });
}

export function getClientEnv(): ClientEnv {
  return parseClientEnv({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_PIX_POLL_INTERVAL_MS:
      process.env.NEXT_PUBLIC_PIX_POLL_INTERVAL_MS,
  });
}

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must only be called on the server.");
  }

  return parseServerEnv(process.env);
}
