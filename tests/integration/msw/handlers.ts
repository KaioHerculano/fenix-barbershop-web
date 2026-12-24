import { http, HttpResponse } from "msw";
import type { components } from "@/generated/openapi";

export type HealthResponse = components["schemas"]["HealthCheck"];

export const handlers = [
  http.get("*/api/v1/health/", () => {
    const payload: HealthResponse = {
      status: "ok",
      checks: {
        app: { status: "ok" },
        database: { status: "ok" },
        redis: { status: "ok" },
      },
    };
    return HttpResponse.json(payload, { status: 200 });
  }),
];
