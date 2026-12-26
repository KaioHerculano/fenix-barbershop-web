import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  attachRequestId,
  fetchUpstream,
  getOrCreateRequestId,
  parseResponseBody,
  safeJsonErrorResponse,
} from "@/shared/api/bff";
import { setAuthCookies } from "@/shared/auth/cookies";
import { validateCsrfRequest } from "@/shared/auth/csrf";
import { getServerEnv } from "@/shared/config/env";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const requestId = getOrCreateRequestId(request);
  const env = getServerEnv();

  const csrf = validateCsrfRequest(request, env.NEXT_PUBLIC_APP_URL);
  if (!csrf.ok) {
    return safeJsonErrorResponse(403, null, requestId);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return safeJsonErrorResponse(400, null, requestId);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return safeJsonErrorResponse(
      400,
      { email: true, password: true },
      requestId,
    );
  }

  try {
    const upstream = await fetchUpstream("/api/v1/accounts/login/", {
      method: "POST",
      body: JSON.stringify(parsed.data),
      contentType: "application/json",
      requestId,
    });

    const data = (await parseResponseBody(upstream)) as {
      access?: unknown;
      refresh?: unknown;
    } | null;

    if (!upstream.ok) {
      return safeJsonErrorResponse(upstream.status, data, requestId);
    }

    if (
      !data ||
      typeof data.access !== "string" ||
      !data.access ||
      typeof data.refresh !== "string" ||
      !data.refresh
    ) {
      return safeJsonErrorResponse(502, null, requestId);
    }

    const res = NextResponse.json({ authenticated: true }, { status: 200 });
    setAuthCookies(
      res,
      { access: data.access, refresh: data.refresh },
      env.AUTH_COOKIE_SECURE,
    );
    return attachRequestId(res, requestId);
  } catch {
    return safeJsonErrorResponse(502, null, requestId);
  }
}
