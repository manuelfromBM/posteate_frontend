import "server-only";

export type QueryValue = string | number | boolean | string[] | undefined;

// Raised for any non-2xx response or network failure. `code` follows the
// suggested error body { "error": { "code", "message" } } (format TO BE DEFINED).
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// The API rejected the request itself (e.g. too many filters or an invalid cursor).
export const isBadRequest = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.status === 400;

export interface ApiRequestOptions {
  query?: Record<string, QueryValue>;
  // Seconds to keep the response in the Next.js data cache. Omit for no cache.
  revalidate?: number;
}

export interface ApiClient {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T>;
}

// Lists are sent comma separated (?commune=a,b), as the search contract proposes.
// Empty values are omitted so the backend applies its defaults.
export function buildQuery(query: Record<string, QueryValue> = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(","));
      continue;
    }
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

// The message names the request and status so a failing call is easy to trace
// (the backend's own message alone does not say which endpoint failed).
async function readError(response: Response, request: string): Promise<ApiError> {
  let code = `HTTP_${response.status}`;
  let message = response.statusText || "Request failed";
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "error" in body) {
      const error = body.error;
      if (typeof error === "object" && error !== null) {
        if ("code" in error && typeof error.code === "string") code = error.code;
        if ("message" in error && typeof error.message === "string") message = error.message;
      }
    }
  } catch {
    // Non-JSON error body: keep the status-based defaults.
  }
  return new ApiError(response.status, code, `${request} → ${response.status} ${code}: ${message}`);
}

export function createApiClient(baseUrl: string, timeoutMs: number): ApiClient {
  return {
    async get<T>(path: string, { query, revalidate }: ApiRequestOptions = {}): Promise<T> {
      const url = `${baseUrl}${path}${buildQuery(query)}`;

      let response: Response;
      try {
        response = await fetch(url, {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(timeoutMs),
          ...(revalidate === undefined ? { cache: "no-store" } : { next: { revalidate } }),
        });
      } catch (cause) {
        const timedOut = cause instanceof DOMException && cause.name === "TimeoutError";
        throw new ApiError(
          0,
          timedOut ? "TIMEOUT" : "NETWORK_ERROR",
          `GET ${url} failed: ${timedOut ? "timeout" : String(cause)}`,
        );
      }

      if (!response.ok) throw await readError(response, `GET ${url}`);
      return (await response.json()) as T;
    },
  };
}
