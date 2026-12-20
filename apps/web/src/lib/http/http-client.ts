import { env } from "@/lib/config/env";

/**
 * Envelope every backend response follows (see docs/backend-contract.types.ts):
 *   éxito → { "data": ... }
 *   error → { "error": { "code": "...", "message": "..." } }
 */
interface SuccessEnvelope<T> {
  data: T;
}

interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
  };
}

export class HttpError extends Error {
  constructor(
    /** HTTP status, or 0 when the request never reached the server. */
    public status: number,
    /** Machine-readable code from the backend, e.g. "categoria_no_encontrada". */
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON-serializable body, or FormData for multipart uploads. */
  body?: unknown;
  signal?: AbortSignal;
}

function isErrorEnvelope(value: unknown): value is ErrorEnvelope {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as ErrorEnvelope).error?.message === "string"
  );
}

/**
 * Thin fetch wrapper the real (Go/Gin) backend is reached through. It unwraps
 * the `{ data }` envelope so callers get the payload directly, and turns any
 * failure into an HttpError carrying the backend's code and message.
 */
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const isFormData = options.body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      // FormData sets its own multipart Content-Type (with the boundary).
      headers: isFormData || options.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: isFormData
        ? (options.body as FormData)
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new HttpError(0, "sin_conexion", "No pudimos conectarnos con el servidor. Revisa tu conexión e intenta de nuevo.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (isErrorEnvelope(json)) {
      throw new HttpError(response.status, json.error.code, json.error.message);
    }
    throw new HttpError(response.status, "error_desconocido", `${method} ${path} falló (${response.status})`);
  }

  return (json as SuccessEnvelope<T>).data;
}

type GetOptions = Omit<RequestOptions, "method" | "body">;

export const httpClient = {
  get: <T>(path: string, options?: GetOptions) => request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: GetOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: GetOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: GetOptions) => request<T>(path, { ...options, method: "DELETE" }),
};
