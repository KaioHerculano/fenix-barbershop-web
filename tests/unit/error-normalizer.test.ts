import { describe, expect, it } from "vitest";
import {
  ApiClientError,
  isApiClientError,
  normalizeApiError,
} from "@/shared/api/error-normalizer";

describe("normalizeApiError", () => {
  it("never leaks raw backend messages or details to the client", () => {
    const err = normalizeApiError(
      400,
      {
        error: {
          code: "raw_db_error",
          message: "IntegrityError: duplicate key value violates unique",
          details: {
            email: ["User with email admin@barber.com already exists."],
            phone: "Invalid phone regex ^[0-9]+$",
          },
        },
      },
      "req-123",
    );

    expect(isApiClientError(err)).toBe(true);
    expect(err).toBeInstanceOf(ApiClientError);
    expect(err.status).toBe(400);
    expect(err.code).toBe("validation_error");
    expect(err.message).toBe(
      "Verifique os dados informados e tente novamente.",
    );
    expect(err.message).not.toContain("IntegrityError");
    expect(err.fieldErrors).toEqual({
      email: "Verifique o valor informado neste campo.",
      phone: "Verifique o valor informado neste campo.",
    });
    expect(err.requestId).toBe("req-123");
  });

  it("extracts safe field highlights from flat 400/422 maps without raw text", () => {
    const err = normalizeApiError(422, {
      company_slug: ["Slug already taken in table companies_company."],
      non_field_errors: ["Internal validation trace."],
    });

    expect(err.status).toBe(422);
    expect(err.code).toBe("validation_error");
    expect(err.message).toBe("Não foi possível processar os dados informados.");
    expect(err.fieldErrors).toEqual({
      company_slug: "Verifique o valor informado neste campo.",
    });
  });

  it("maps status codes exclusively for 401, 403, 404, 409, 429 and 5xx", () => {
    const err401 = normalizeApiError(401, {
      detail: "Token has wrong type",
      code: "token_not_valid",
    });
    expect(err401.code).toBe("unauthorized");
    expect(err401.message).not.toContain("Token has wrong type");
    expect(err401.fieldErrors).toEqual({});

    expect(normalizeApiError(403, { detail: "Role OWNER required" }).code).toBe(
      "permission_denied",
    );
    expect(
      normalizeApiError(404, { detail: "Barber matching query does not exist" })
        .code,
    ).toBe("not_found");
    expect(normalizeApiError(409, {}).code).toBe("conflict");
    expect(normalizeApiError(429, {}).code).toBe("rate_limited");

    const serverErr = normalizeApiError(
      502,
      "Traceback (most recent call)",
      "req-502",
    );
    expect(serverErr.code).toBe("internal_server_error");
    expect(serverErr.message).not.toContain("Traceback");
    expect(serverErr.requestId).toBe("req-502");
    expect(isApiClientError(new Error("other"))).toBe(false);
  });

  it("ignores top-level metadata when error envelope has no details object and blocks prototype keys", () => {
    const errEnvelopeNoDetails = normalizeApiError(400, {
      error: {
        code: "validation_error",
        message: "Raw backend text",
      },
      timestamp: "2026-12-24T14:00:00Z",
      path: "/api/v1/payments/create/",
    });
    expect(errEnvelopeNoDetails.fieldErrors).toEqual({});

    const maliciousPayload = JSON.parse(
      '{"__proto__":"polluted","constructor":"bad","prototype":"bad","email":["invalid"]}',
    ) as unknown;
    const errProto = normalizeApiError(400, maliciousPayload);
    expect(errProto.fieldErrors).toEqual({
      email: "Verifique o valor informado neste campo.",
    });
    expect(Object.keys(errProto.fieldErrors)).toEqual(["email"]);
  });
});
