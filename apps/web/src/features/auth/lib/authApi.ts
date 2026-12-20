// Low-level calls to the Go `auth` module (/api/v1/auth). They run in the
// browser and go through the same-origin proxy set up in next.config.js, so
// the HttpOnly refresh cookie (`posteate_refresh`, path /api/v1/auth) is a
// first-party cookie of the web app.

const AUTH_BASE_PATH = "/api/v1/auth";

// Raised for any non-2xx response or network failure. `code` is the stable
// code from { "error": { "code", "message" } } or a status-based fallback.
export class AuthApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

// Shapes as the API emits them (snake_case).
export interface ApiUser {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  profile_image_url: string | null;
  email_verified_at: string | null;
  is_verified: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ApiSession {
  user: ApiUser;
  access_token: string;
  token_type: "Bearer";
  // Seconds.
  expires_in: number;
  refresh_expires_in: number;
}

interface AuthRequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  accessToken?: string;
}

// Returns the `data` field of the response, or undefined for 204 No Content.
export async function authRequest<T>(
  path: string,
  { method = "POST", body, accessToken }: AuthRequestOptions = {},
): Promise<T | undefined> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let response: Response;
  try {
    response = await fetch(`${AUTH_BASE_PATH}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (cause) {
    throw new AuthApiError(0, "NETWORK_ERROR", String(cause));
  }

  if (!response.ok) throw await readError(response);
  if (response.status === 204) return undefined;

  const payload = (await response.json()) as { data: T };
  return payload.data;
}

async function readError(response: Response): Promise<AuthApiError> {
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
    // Non-JSON body (e.g. the proxy could not reach the API): keep the defaults.
  }
  return new AuthApiError(response.status, code, message);
}
