import { describe, expect, it } from "vitest";
import { sanitizeProxyPath } from "@/shared/api/bff";
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  validateCsrfRequest,
} from "@/shared/auth/csrf";

const APP_URL = "http://localhost:3000";
const postReq = (headers: Record<string, string>) =>
  new Request(`${APP_URL}/api/auth/login`, { method: "POST", headers });

describe("validateCsrfRequest", () => {
  it("allows safe GET requests without CSRF header or origin", () => {
    const req = new Request(`${APP_URL}/api/proxy/v1/health/`);
    expect(validateCsrfRequest(req, APP_URL)).toEqual({ ok: true });
  });

  it("rejects mutations missing header, with wrong origin, or non-JSON content-type", () => {
    const cases: Array<[Record<string, string>, string]> = [
      [
        { origin: APP_URL, "content-type": "application/json" },
        "missing_csrf_header",
      ],
      [
        {
          origin: "https://evil.example.com",
          [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
          "content-type": "application/json",
        },
        "origin_mismatch",
      ],
      [
        {
          origin: APP_URL,
          [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
          "content-type": "application/x-www-form-urlencoded",
        },
        "invalid_content_type",
      ],
    ];
    for (const [headers, reason] of cases) {
      expect(validateCsrfRequest(postReq(headers), APP_URL)).toEqual({
        ok: false,
        reason,
      });
    }
  });

  it("accepts mutating requests with valid origin, CSRF header and JSON content-type", () => {
    const req = postReq({
      origin: APP_URL,
      [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
      "content-type": "application/json",
    });
    expect(validateCsrfRequest(req, APP_URL)).toEqual({ ok: true });
  });
});

describe("sanitizeProxyPath", () => {
  it("normalizes /api/v1 and /v1 prefixes cleanly", () => {
    expect(sanitizeProxyPath(["api", "v1", "loyalty", "me"])).toEqual({
      ok: true,
      apiPath: "/api/v1/loyalty/me/",
    });
    expect(sanitizeProxyPath(["v1", "health"])).toEqual({
      ok: true,
      apiPath: "/api/v1/health/",
    });
    expect(sanitizeProxyPath(["companies", "fenix", "services"])).toEqual({
      ok: true,
      apiPath: "/api/v1/companies/fenix/services/",
    });
  });

  it("rejects empty paths, traversal, and blocked internal endpoints", () => {
    const bad: Array<[string[], 400 | 403, string]> = [
      [[], 400, "invalid_path"],
      [["v1", "..", "admin"], 400, "invalid_path"],
      [["v1", "%2e%2e", "admin"], 400, "invalid_path"],
      [["v1", "payments", "webhook"], 403, "blocked_path"],
      [["v1", "accounts", "login"], 403, "blocked_path"],
      [["v1", "accounts", "token", "refresh"], 403, "blocked_path"],
    ];
    for (const [segments, status, reason] of bad) {
      expect(sanitizeProxyPath(segments)).toEqual({
        ok: false,
        status,
        reason,
      });
    }
  });
});
