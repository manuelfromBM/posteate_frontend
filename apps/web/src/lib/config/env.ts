/**
 * Central place to read runtime config. Everything here is read on both
 * server and client, so only NEXT_PUBLIC_* vars are used.
 */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api",
  useMocks: process.env.NEXT_PUBLIC_USE_MOCKS !== "false",
};
