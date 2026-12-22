import { describe, expect, it } from "vitest";
import { parseClientEnv, parseServerEnv } from "@/shared/config/env";

describe("env config validation", () => {
  it("parses valid client env with defaults", () => {
    const env = parseClientEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });

    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.NEXT_PUBLIC_PIX_POLL_INTERVAL_MS).toBe(5000);
  });

  it("parses valid server env and coerces optional fields", () => {
    const env = parseServerEnv({
      API_BASE_URL: "http://localhost:8000",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      AUTH_COOKIE_SECURE: "true",
      API_TIMEOUT_MS: "15000",
      NEXT_PUBLIC_PIX_POLL_INTERVAL_MS: "3000",
    });

    expect(env.API_BASE_URL).toBe("http://localhost:8000");
    expect(env.AUTH_COOKIE_SECURE).toBe(true);
    expect(env.API_TIMEOUT_MS).toBe(15000);
    expect(env.NEXT_PUBLIC_PIX_POLL_INTERVAL_MS).toBe(3000);
  });

  it("fails fast when required URLs are missing or invalid", () => {
    expect(() =>
      parseServerEnv({
        API_BASE_URL: "not-a-url",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      }),
    ).toThrow();
  });
});
