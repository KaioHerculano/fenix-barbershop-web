import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "@/generated/openapi";
import { normalizeApiError } from "@/shared/api/error-normalizer";
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  isMutatingMethod,
} from "@/shared/auth/csrf";

const csrfMiddleware: Middleware = {
  async onRequest({ request }) {
    if (isMutatingMethod(request.method)) {
      request.headers.set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    }
    return request;
  },
};

export function createApiClient(baseUrl = "/api/proxy") {
  const client = createClient<paths>({
    baseUrl,
    credentials: "same-origin",
  });
  client.use(csrfMiddleware);
  return client;
}

export const apiClient = createApiClient();

export async function unwrapApiResult<T>(
  promise: Promise<{
    data?: T;
    error?: unknown;
    response: Response;
  }>,
): Promise<T> {
  const { data, error, response } = await promise;
  if (!response.ok || error !== undefined || data === undefined) {
    const requestId = response.headers.get("x-request-id") ?? undefined;
    throw normalizeApiError(response.status, error, requestId);
  }
  return data;
}
