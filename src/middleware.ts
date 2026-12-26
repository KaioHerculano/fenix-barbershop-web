import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME } from "@/shared/auth/cookies";

const PROTECTED_EXACT_OR_PREFIX = ["/profile", "/loyalty", "/payments/"];

function isProtectedPath(pathname: string): boolean {
  if (
    PROTECTED_EXACT_OR_PREFIX.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix),
    )
  ) {
    return true;
  }

  return /^\/[^/]+\/(appointments|staff)(\/|$)/.test(pathname);
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const accessCookie = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (accessCookie) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|models/|images/|draco/).*)",
  ],
};
