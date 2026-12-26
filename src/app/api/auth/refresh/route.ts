import { NextResponse, type NextRequest } from "next/server";
import {
  attachRequestId,
  getOrCreateRequestId,
  refreshWithDjango,
  safeJsonErrorResponse,
} from "@/shared/api/bff";
import {
  clearAuthCookies,
  readAuthCookies,
  setAuthCookies,
} from "@/shared/auth/cookies";
import { validateCsrfRequest } from "@/shared/auth/csrf";
import { getServerEnv } from "@/shared/config/env";

export async function POST(request: NextRequest) {
  const requestId = getOrCreateRequestId(request);
  const env = getServerEnv();

  const csrf = validateCsrfRequest(request, env.NEXT_PUBLIC_APP_URL);
  if (!csrf.ok) {
    return safeJsonErrorResponse(403, null, requestId);
  }

  const { refreshToken } = readAuthCookies(request);
  if (!refreshToken) {
    const res = safeJsonErrorResponse(401, null, requestId);
    clearAuthCookies(res, env.AUTH_COOKIE_SECURE);
    return res;
  }

  const pair = await refreshWithDjango(refreshToken, requestId);
  if (!pair) {
    const res = safeJsonErrorResponse(401, null, requestId);
    clearAuthCookies(res, env.AUTH_COOKIE_SECURE);
    return res;
  }

  const res = NextResponse.json({ authenticated: true }, { status: 200 });
  setAuthCookies(res, pair, env.AUTH_COOKIE_SECURE);
  return attachRequestId(res, requestId);
}
