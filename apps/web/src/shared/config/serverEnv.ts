import "server-only";

// Server-only configuration. Never exposed to the browser: every API call is
// made from the Next.js server (SSR).
export const serverEnv = {
  // Base URL of the Go API, including the version prefix if there is one
  // (e.g. "http://localhost:8080" or "https://api.example.com/api/v1").
  // Empty means the web runs on mock data.
  apiBaseUrl: (process.env.POSTEATE_API_URL ?? "").replace(/\/+$/, ""),
  // Per-request timeout, in milliseconds.
  apiTimeoutMs: Number(process.env.POSTEATE_API_TIMEOUT_MS) || 8000,
} as const;
