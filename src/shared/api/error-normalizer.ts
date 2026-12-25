export type FieldErrors = Readonly<Record<string, string>>;

const SAFE_FIELD_ERROR_MESSAGE = "Verifique o valor informado neste campo.";

const STATUS_ERROR_MAP: Record<number, { code: string; message: string }> = {
  400: {
    code: "validation_error",
    message: "Verifique os dados informados e tente novamente.",
  },
  401: {
    code: "unauthorized",
    message: "Sua sessão expirou. Faça login novamente para continuar.",
  },
  403: {
    code: "permission_denied",
    message: "Você não tem permissão para realizar esta ação.",
  },
  404: {
    code: "not_found",
    message: "O recurso solicitado não foi encontrado.",
  },
  409: {
    code: "conflict",
    message:
      "Conflito com o estado atual. Atualize os dados e tente novamente.",
  },
  422: {
    code: "validation_error",
    message: "Não foi possível processar os dados informados.",
  },
  429: {
    code: "rate_limited",
    message: "Muitas tentativas em sequência. Aguarde alguns instantes.",
  },
};

const IGNORED_FIELD_KEYS = new Set([
  "detail",
  "error",
  "code",
  "message",
  "non_field_errors",
  "__proto__",
  "constructor",
  "prototype",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractSafeFieldKeys(status: number, body: unknown): FieldErrors {
  if (status !== 400 && status !== 422) {
    return {};
  }
  if (!isRecord(body)) {
    return {};
  }

  let source: Record<string, unknown>;
  if ("error" in body && isRecord(body.error)) {
    if (!isRecord(body.error.details)) {
      return {};
    }
    source = body.error.details;
  } else {
    source = body;
  }

  const fields: Record<string, string> = Object.create(null);
  for (const key of Object.keys(source)) {
    if (!IGNORED_FIELD_KEYS.has(key)) {
      Object.defineProperty(fields, key, {
        value: SAFE_FIELD_ERROR_MESSAGE,
        enumerable: true,
        configurable: true,
        writable: true,
      });
    }
  }
  return { ...fields };
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldErrors;
  readonly requestId: string | undefined;

  constructor(params: {
    readonly status: number;
    readonly code: string;
    readonly message: string;
    readonly fieldErrors?: FieldErrors;
    readonly requestId?: string | undefined;
  }) {
    super(params.message);
    this.name = "ApiClientError";
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors ?? {};
    this.requestId = params.requestId;
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

export function normalizeApiError(
  status: number,
  body: unknown,
  requestId?: string,
): ApiClientError {
  const mapped =
    STATUS_ERROR_MAP[status] ??
    (status >= 500
      ? {
          code: "internal_server_error",
          message: "Erro interno no servidor. Tente novamente em instantes.",
        }
      : {
          code: "request_error",
          message: "Não foi possível concluir a requisição.",
        });

  return new ApiClientError({
    status,
    code: mapped.code,
    message: mapped.message,
    fieldErrors: extractSafeFieldKeys(status, body),
    requestId,
  });
}
