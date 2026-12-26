import { NextResponse, type NextRequest } from "next/server";
import { normalizeApiError } from "@/shared/api/error-normalizer";
import {
  refreshTokensSingleFlight,
  type TokenPair,
} from "@/shared/auth/refresh-mutex";
import { getServerEnv } from "@/shared/config/env";

const REQUEST_ID_HEADER = "x-request-id";
const SAFE_REQUEST_ID_RE = /^[a-zA-Z0-9._-]{1,128}$/;

const BLOCKED_PROXY_PREFIXES = [
  "payments/webhook",
  "accounts/login",
  "accounts/token/refresh",
];

export type ProxyPathResult =
  | { readonly ok: true; readonly apiPath: string }
  | {
      readonly ok: false;
      readonly status: 400 | 403;
      readonly reason: "invalid_path" | "blocked_path";
    };

export function getOrCreateRequestId(request: Request): string {
  const incoming = request.headers.get(REQUEST_ID_HEADER)?.trim();
  if (incoming && SAFE_REQUEST_ID_RE.test(incoming)) {
    return incoming;
  }
  return crypto.randomUUID();
}

export function sanitizeProxyPath(
  segments: readonly string[],
): ProxyPathResult {
  if (!segments.length) {
    return { ok: false, status: 400, reason: "invalid_path" };
  }

  const decoded: string[] = [];
  for (const raw of segments) {
    let segment: string;
    try {
      segment = decodeURIComponent(raw);
    } catch {
      return { ok: false, status: 400, reason: "invalid_path" };
    }
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("/") ||
      segment.includes("\\") ||
      segment.includes("\0")
    ) {
      return { ok: false, status: 400, reason: "invalid_path" };
    }
    decoded.push(segment);
  }

  let normalized: string[];
  if (decoded[0] === "api" && decoded[1] === "v1") {
    normalized = decoded.slice(2);
  } else if (decoded[0] === "v1") {
    normalized = decoded.slice(1);
  } else {
    normalized = decoded;
  }

  if (!normalized.length) {
    return { ok: false, status: 400, reason: "invalid_path" };
  }

  const joined = normalized.join("/");
  const lower = joined.toLowerCase();
  if (
    BLOCKED_PROXY_PREFIXES.some(
      (prefix) => lower === prefix || lower.startsWith(`${prefix}/`),
    )
  ) {
    return { ok: false, status: 403, reason: "blocked_path" };
  }

  return { ok: true, apiPath: `/api/v1/${joined}/` };
}

export function safeJsonErrorResponse(
  status: number,
  body: unknown,
  requestId: string,
): NextResponse {
  const err = normalizeApiError(status, body, requestId);
  const res = NextResponse.json(
    {
      error: {
        code: err.code,
        message: err.message,
        fieldErrors: err.fieldErrors,
        requestId,
      },
    },
    { status },
  );
  res.headers.set(REQUEST_ID_HEADER, requestId);
  return res;
}

export async function parseResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function fetchUpstream(
  apiPath: string,
  init: {
    readonly method?: string;
    readonly accessToken?: string | undefined;
    readonly body?: string | undefined;
    readonly contentType?: string | null;
    readonly idempotencyKey?: string | null;
    readonly requestId: string;
  },
): Promise<Response> {
  const env = getServerEnv();
  const url = `${env.API_BASE_URL.replace(/\/+$/, "")}${apiPath}`;
  const headers = new Headers();
  headers.set("Accept", "application/json");
  headers.set(REQUEST_ID_HEADER, init.requestId);

  if (init.accessToken) {
    headers.set("Authorization", `Bearer ${init.accessToken}`);
  }
  if (init.contentType) {
    headers.set("Content-Type", init.contentType);
  }
  if (init.idempotencyKey) {
    headers.set("Idempotency-Key", init.idempotencyKey);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.API_TIMEOUT_MS);

  try {
    const reqInit: RequestInit = {
      method: init.method ?? "GET",
      headers,
      signal: controller.signal,
      cache: "no-store",
    };
    if (init.body !== undefined) {
      reqInit.body = init.body;
    }
    return await fetch(url, reqInit);
  } finally {
    clearTimeout(timer);
  }
}

export async function refreshWithDjango(
  refreshToken: string,
  requestId: string,
): Promise<TokenPair | null> {
  try {
    return await refreshTokensSingleFlight(refreshToken, async (token) => {
      const response = await fetchUpstream("/api/v1/accounts/token/refresh/", {
        method: "POST",
        body: JSON.stringify({ refresh: token }),
        contentType: "application/json",
        requestId,
      });

      if (!response.ok) {
        throw new Error(`refresh_failed_${response.status}`);
      }

      const data = (await parseResponseBody(response)) as {
        access?: unknown;
        refresh?: unknown;
      } | null;

      if (!data || typeof data.access !== "string" || !data.access) {
        throw new Error("refresh_invalid_payload");
      }

      return {
        access: data.access,
        refresh:
          typeof data.refresh === "string" && data.refresh
            ? data.refresh
            : token,
      };
    });
  } catch {
    return null;
  }
}

export function attachRequestId(
  response: NextResponse,
  requestId: string,
): NextResponse {
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

export function buildQueryString(request: NextRequest): string {
  const qs = request.nextUrl.searchParams.toString();
  return qs ? `?${qs}` : "";
}
