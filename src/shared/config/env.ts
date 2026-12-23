import { z } from "zod";

const booleanStringSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const absoluteHttpUrlSchema = z
  .string()
  .trim()
  .min(1)
  .url()
  .refine(
    (value) => /^https?:\/\//i.test(value),
    "URL must use http:// or https:// protocol.",
  );

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: absoluteHttpUrlSchema,
  NEXT_PUBLIC_PIX_POLL_INTERVAL_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(60000)
    .default(5000),
});

export const serverEnvSchema = clientEnvSchema.extend({
  API_BASE_URL: absoluteHttpUrlSchema,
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

export function resolveMetadataBase(
  ...args: [rawUrl?: string | undefined]
): URL {
  const rawUrl = args.length > 0 ? args[0] : process.env.NEXT_PUBLIC_APP_URL;
  const normalizedUrl = rawUrl?.trim();

  if (!normalizedUrl) {
    throw new Error(
      "Missing required environment variable NEXT_PUBLIC_APP_URL. Configure a valid absolute HTTP(S) URL for metadataBase.",
    );
  }

  try {
    const parsedUrl = new URL(normalizedUrl);
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return parsedUrl;
    }
  } catch {
    // Throw unified invalid URL error below.
  }

  throw new Error(
    `Invalid environment variable NEXT_PUBLIC_APP_URL ("${normalizedUrl}"): expected a valid absolute http:// or https:// URL for metadataBase.`,
  );
}
