import { NextResponse, type NextRequest } from "next/server";
import {
  attachRequestId,
  getOrCreateRequestId,
  safeJsonErrorResponse,
} from "@/shared/api/bff";
import { clearAuthCookies } from "@/shared/auth/cookies";
import { validateCsrfRequest } from "@/shared/auth/csrf";
import { getServerEnv } from "@/shared/config/env";

export async function POST(request: NextRequest) {
  const requestId = getOrCreateRequestId(request);
  const env = getServerEnv();

  const csrf = validateCsrfRequest(request, env.NEXT_PUBLIC_APP_URL);
  if (!csrf.ok) {
    return safeJsonErrorResponse(403, null, requestId);
  }

  const res = NextResponse.json({ authenticated: false }, { status: 200 });
  clearAuthCookies(res, env.AUTH_COOKIE_SECURE);
  return attachRequestId(res, requestId);
}
