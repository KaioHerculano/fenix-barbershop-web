import type { NextRequest, NextResponse } from "next/server";

export const ACCESS_COOKIE_NAME = "fenix_access_token";
export const REFRESH_COOKIE_NAME = "fenix_refresh_token";

export const ACCESS_COOKIE_MAX_AGE_SECONDS = 3600;
export const REFRESH_COOKIE_MAX_AGE_SECONDS = 86400;

export interface AuthTokenPair {
  readonly access: string;
  readonly refresh?: string | undefined;
}

export function readAuthCookies(request: NextRequest): {
  readonly accessToken: string | undefined;
  readonly refreshToken: string | undefined;
} {
  return {
    accessToken: request.cookies.get(ACCESS_COOKIE_NAME)?.value,
    refreshToken: request.cookies.get(REFRESH_COOKIE_NAME)?.value,
  };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: AuthTokenPair,
  secure: boolean,
): void {
  response.cookies.set(ACCESS_COOKIE_NAME, tokens.access, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: ACCESS_COOKIE_MAX_AGE_SECONDS,
  });

  if (tokens.refresh) {
    response.cookies.set(REFRESH_COOKIE_NAME, tokens.refresh, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/api",
      maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
    });
  }
}

export function clearAuthCookies(
  response: NextResponse,
  secure: boolean,
): void {
  response.cookies.set(ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/api",
    maxAge: 0,
  });
}
