import { afterEach, describe, expect, it } from "vitest";
import {
  parseClientEnv,
  parseServerEnv,
  resolveMetadataBase,
} from "@/shared/config/env";

const ORIGINAL_APP_URL = process.env.NEXT_PUBLIC_APP_URL;

afterEach(() => {
  if (ORIGINAL_APP_URL === undefined) {
    delete process.env.NEXT_PUBLIC_APP_URL;
  } else {
    process.env.NEXT_PUBLIC_APP_URL = ORIGINAL_APP_URL;
  }
});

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
    expect(() => parseClientEnv({})).toThrow();
    expect(() =>
      parseClientEnv({ NEXT_PUBLIC_APP_URL: "localhost:3000" }),
    ).toThrow();
  });
});

describe("resolveMetadataBase", () => {
  it("resolves valid absolute HTTP(S) URLs and trims whitespace", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.fenixbarbershop.com.br";
    expect(resolveMetadataBase().origin).toBe(
      "https://app.fenixbarbershop.com.br",
    );
    expect(resolveMetadataBase("  http://localhost:3000  ").origin).toBe(
      "http://localhost:3000",
    );
  });

  it("throws a clear error when NEXT_PUBLIC_APP_URL is missing or blank", () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    expect(() => resolveMetadataBase()).toThrowError(
      /Missing required environment variable NEXT_PUBLIC_APP_URL/i,
    );
    for (const emptyValue of [undefined, "", "   "]) {
      expect(() => resolveMetadataBase(emptyValue)).toThrowError(
        /Missing required environment variable NEXT_PUBLIC_APP_URL/i,
      );
    }
  });

  it.each([
    "not-a-valid-url",
    "/apenas-caminho-relativo",
    "localhost:3000",
    "ftp://files.fenixbarbershop.com.br",
  ])("throws a clear error for invalid URL %s", (invalidUrl) => {
    expect(() => resolveMetadataBase(invalidUrl)).toThrowError(
      /Invalid environment variable NEXT_PUBLIC_APP_URL/i,
    );
  });
});
