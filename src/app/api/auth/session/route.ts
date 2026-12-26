import { NextResponse, type NextRequest } from "next/server";
import {
  attachRequestId,
  fetchUpstream,
  getOrCreateRequestId,
  parseResponseBody,
  refreshWithDjango,
} from "@/shared/api/bff";
import {
  clearAuthCookies,
  readAuthCookies,
  setAuthCookies,
} from "@/shared/auth/cookies";
import type { TokenPair } from "@/shared/auth/refresh-mutex";
import { getServerEnv } from "@/shared/config/env";

function unauthenticatedResponse(
  requestId: string,
  secure: boolean,
  clearCookies: boolean,
): NextResponse {
  const res = NextResponse.json(
    { authenticated: false, user: null },
    { status: 200 },
  );
  if (clearCookies) {
    clearAuthCookies(res, secure);
  }
  return attachRequestId(res, requestId);
}

export async function GET(request: NextRequest) {
  const requestId = getOrCreateRequestId(request);
  const env = getServerEnv();
  const { accessToken, refreshToken } = readAuthCookies(request);

  if (!accessToken && !refreshToken) {
    return unauthenticatedResponse(requestId, env.AUTH_COOKIE_SECURE, false);
  }

  let currentAccess = accessToken;
  let rotatedPair: TokenPair | null = null;

  if (!currentAccess && refreshToken) {
    rotatedPair = await refreshWithDjango(refreshToken, requestId);
    if (!rotatedPair) {
      return unauthenticatedResponse(requestId, env.AUTH_COOKIE_SECURE, true);
    }
    currentAccess = rotatedPair.access;
  }

  try {
    let upstream = await fetchUpstream("/api/v1/accounts/me/", {
      method: "GET",
      accessToken: currentAccess,
      requestId,
    });

    if (upstream.status === 401 && refreshToken && !rotatedPair) {
      rotatedPair = await refreshWithDjango(refreshToken, requestId);
      if (!rotatedPair) {
        return unauthenticatedResponse(requestId, env.AUTH_COOKIE_SECURE, true);
      }
      upstream = await fetchUpstream("/api/v1/accounts/me/", {
        method: "GET",
        accessToken: rotatedPair.access,
        requestId,
      });
    }

    if (!upstream.ok) {
      return unauthenticatedResponse(
        requestId,
        env.AUTH_COOKIE_SECURE,
        upstream.status === 401,
      );
    }

    const user = await parseResponseBody(upstream);
    const res = NextResponse.json(
      { authenticated: true, user },
      { status: 200 },
    );
    if (rotatedPair) {
      setAuthCookies(res, rotatedPair, env.AUTH_COOKIE_SECURE);
    }
    return attachRequestId(res, requestId);
  } catch {
    return unauthenticatedResponse(requestId, env.AUTH_COOKIE_SECURE, false);
  }
}
