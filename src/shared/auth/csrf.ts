export const CSRF_HEADER_NAME = "x-fenix-csrf";
export const CSRF_HEADER_VALUE = "1";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function isMutatingMethod(method: string): boolean {
  return MUTATING_METHODS.has(method.toUpperCase());
}

function extractRequestOrigin(headers: Headers): string | null {
  const origin = headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).origin;
    } catch {
      return null;
    }
  }

  const referer = headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      return null;
    }
  }

  return null;
}

export function validateCsrfRequest(
  request: Request,
  allowedAppUrl: string,
): { readonly ok: true } | { readonly ok: false; readonly reason: string } {
  if (!isMutatingMethod(request.method)) {
    return { ok: true };
  }

  if (request.headers.get(CSRF_HEADER_NAME) !== CSRF_HEADER_VALUE) {
    return { ok: false, reason: "missing_csrf_header" };
  }

  let expectedOrigin: string;
  try {
    expectedOrigin = new URL(allowedAppUrl).origin;
  } catch {
    return { ok: false, reason: "invalid_app_origin" };
  }

  const requestOrigin = extractRequestOrigin(request.headers);
  if (!requestOrigin || requestOrigin !== expectedOrigin) {
    return { ok: false, reason: "origin_mismatch" };
  }

  const contentType = request.headers.get("content-type");
  if (
    contentType !== null &&
    !contentType.toLowerCase().startsWith("application/json")
  ) {
    return { ok: false, reason: "invalid_content_type" };
  }

  return { ok: true };
}
