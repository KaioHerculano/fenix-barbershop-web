import { NextResponse, type NextRequest } from "next/server";
import {
  attachRequestId,
  buildQueryString,
  fetchUpstream,
  getOrCreateRequestId,
  parseResponseBody,
  refreshWithDjango,
  safeJsonErrorResponse,
  sanitizeProxyPath,
} from "@/shared/api/bff";
import {
  clearAuthCookies,
  readAuthCookies,
  setAuthCookies,
} from "@/shared/auth/cookies";
import { isMutatingMethod, validateCsrfRequest } from "@/shared/auth/csrf";
import type { TokenPair } from "@/shared/auth/refresh-mutex";
import { getServerEnv } from "@/shared/config/env";

interface RouteContext {
  readonly params: Promise<{ path: string[] }>;
}

async function handleProxy(request: NextRequest, context: RouteContext) {
  const requestId = getOrCreateRequestId(request);
  const env = getServerEnv();

  const csrf = validateCsrfRequest(request, env.NEXT_PUBLIC_APP_URL);
  if (!csrf.ok) {
    return safeJsonErrorResponse(403, null, requestId);
  }

  const { path } = await context.params;
  const pathResult = sanitizeProxyPath(path);
  if (!pathResult.ok) {
    return safeJsonErrorResponse(pathResult.status, null, requestId);
  }

  const targetPath = `${pathResult.apiPath}${buildQueryString(request)}`;
  const { accessToken, refreshToken } = readAuthCookies(request);
  const body = isMutatingMethod(request.method)
    ? await request.text()
    : undefined;
  const contentType = request.headers.get("content-type");
  const idempotencyKey = request.headers.get("idempotency-key");

  let currentAccess = accessToken;
  let rotatedPair: TokenPair | null = null;

  if (!currentAccess && refreshToken) {
    rotatedPair = await refreshWithDjango(refreshToken, requestId);
    if (rotatedPair) {
      currentAccess = rotatedPair.access;
    }
  }

  try {
    let upstream = await fetchUpstream(targetPath, {
      method: request.method,
      accessToken: currentAccess,
      body: body || undefined,
      contentType,
      idempotencyKey,
      requestId,
    });

    if (upstream.status === 401 && refreshToken && !rotatedPair) {
      rotatedPair = await refreshWithDjango(refreshToken, requestId);
      if (rotatedPair) {
        upstream = await fetchUpstream(targetPath, {
          method: request.method,
          accessToken: rotatedPair.access,
          body: body || undefined,
          contentType,
          idempotencyKey,
          requestId,
        });
      }
    }

    if (!upstream.ok) {
      const errorBody = await parseResponseBody(upstream);
      const errorRes = safeJsonErrorResponse(
        upstream.status,
        errorBody,
        requestId,
      );
      if (upstream.status === 401) {
        clearAuthCookies(errorRes, env.AUTH_COOKIE_SECURE);
      } else if (rotatedPair) {
        setAuthCookies(errorRes, rotatedPair, env.AUTH_COOKIE_SECURE);
      }
      return errorRes;
    }

    if (upstream.status === 204) {
      const emptyRes = new NextResponse(null, { status: 204 });
      if (rotatedPair) {
        setAuthCookies(emptyRes, rotatedPair, env.AUTH_COOKIE_SECURE);
      }
      return attachRequestId(emptyRes, requestId);
    }

    const payload = await parseResponseBody(upstream);
    const res = NextResponse.json(payload, { status: upstream.status });
    if (rotatedPair) {
      setAuthCookies(res, rotatedPair, env.AUTH_COOKIE_SECURE);
    }
    return attachRequestId(res, requestId);
  } catch {
    return safeJsonErrorResponse(502, null, requestId);
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
