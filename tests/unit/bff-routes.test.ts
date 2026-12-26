// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { GET as sessionGet } from "@/app/api/auth/session/route";
import {
  GET as proxyGet,
  POST as proxyPost,
} from "@/app/api/proxy/[...path]/route";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "@/shared/auth/cookies";
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE } from "@/shared/auth/csrf";
import { resetRefreshMutexForTests } from "@/shared/auth/refresh-mutex";

const APP_URL = "http://localhost:3000";
const CSRF_JSON = {
  origin: APP_URL,
  "content-type": "application/json",
  [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
};

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

function makeReq(
  path: string,
  method = "GET",
  opts: {
    body?: unknown;
    headers?: Record<string, string>;
    cookies?: Record<string, string>;
  } = {},
) {
  const headers = new Headers(opts.headers);
  if (opts.cookies) {
    headers.set(
      "cookie",
      Object.entries(opts.cookies)
        .map(([k, v]) => `${k}=${v}`)
        .join("; "),
    );
  }
  const url = `${APP_URL}${path}`;
  return opts.body !== undefined
    ? new NextRequest(url, { method, headers, body: JSON.stringify(opts.body) })
    : new NextRequest(url, { method, headers });
}

describe("BFF Route Handlers", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    resetRefreshMutexForTests();
    process.env = {
      ...originalEnv,
      API_BASE_URL: "http://localhost:8000",
      NEXT_PUBLIC_APP_URL: APP_URL,
      AUTH_COOKIE_SECURE: "false",
      API_TIMEOUT_MS: "5000",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("POST /api/auth/login sets HttpOnly cookies without exposing JWT in body", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonRes({ access: "jwt-access", refresh: "jwt-refresh" }),
    );
    const res = await loginPost(
      makeReq("/api/auth/login", "POST", {
        headers: CSRF_JSON,
        body: { email: "barber@fenix.app", password: "secret" },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ authenticated: true });
    const cookies = res.headers.getSetCookie().join(" | ");
    expect(cookies).toContain(`${ACCESS_COOKIE_NAME}=jwt-access`);
    expect(cookies).toContain(`${REFRESH_COOKIE_NAME}=jwt-refresh`);
    expect(cookies.toLowerCase()).toContain("httponly");
    expect(cookies).toContain("Path=/api");
  });

  it("POST /api/auth/logout expires both cookies", async () => {
    const res = await logoutPost(
      makeReq("/api/auth/logout", "POST", { headers: CSRF_JSON }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ authenticated: false });
    expect(res.headers.getSetCookie().join(" | ")).toContain("Max-Age=0");
  });

  it("GET /api/auth/session refreshes once on 401 and returns authenticated user", async () => {
    const user = {
      id: "u1",
      email: "barber@fenix.app",
      full_name: "Arthur",
      phone: "11999998888",
    };
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("", { status: 401 }))
      .mockResolvedValueOnce(
        jsonRes({ access: "fresh-access", refresh: "fresh-refresh" }),
      )
      .mockResolvedValueOnce(jsonRes(user));

    const res = await sessionGet(
      makeReq("/api/auth/session", "GET", {
        cookies: {
          [ACCESS_COOKIE_NAME]: "expired-access",
          [REFRESH_COOKIE_NAME]: "valid-refresh",
        },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ authenticated: true, user });
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(res.headers.getSetCookie().join(" | ")).toContain("fresh-access");
  });

  it("/api/proxy/[...path] blocks missing CSRF and webhook path, and replays after refresh", async () => {
    const csrfBlocked = await proxyPost(
      makeReq("/api/proxy/v1/payments/create", "POST", {
        headers: { origin: APP_URL, "content-type": "application/json" },
        body: { appointment_id: "apt-1" },
      }),
      { params: Promise.resolve({ path: ["v1", "payments", "create"] }) },
    );
    expect(csrfBlocked.status).toBe(403);

    const webhookBlocked = await proxyPost(
      makeReq("/api/proxy/v1/payments/webhook", "POST", {
        headers: CSRF_JSON,
        body: {},
      }),
      { params: Promise.resolve({ path: ["v1", "payments", "webhook"] }) },
    );
    expect(webhookBlocked.status).toBe(403);

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("", { status: 401 }))
      .mockResolvedValueOnce(
        jsonRes({ access: "rotated-a", refresh: "rotated-r" }),
      )
      .mockResolvedValueOnce(jsonRes({ balance: 120 }));

    const replayed = await proxyGet(
      makeReq("/api/proxy/v1/loyalty/me", "GET", {
        cookies: {
          [ACCESS_COOKIE_NAME]: "stale-a",
          [REFRESH_COOKIE_NAME]: "stale-r",
        },
      }),
      { params: Promise.resolve({ path: ["v1", "loyalty", "me"] }) },
    );
    expect(replayed.status).toBe(200);
    expect(await replayed.json()).toEqual({ balance: 120 });
    expect(replayed.headers.getSetCookie().join(" | ")).toContain("rotated-a");
  });
});
