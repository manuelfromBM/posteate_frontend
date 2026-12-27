import "server-only";

import { serverEnv } from "@/shared/config/serverEnv";

import { createHttpRepositories } from "./http";
import { createMockRepositories } from "./mock";
import type { Repositories } from "./repositories";

export type * from "./repositories";
export { ApiError, isBadRequest } from "./http";

let repositories: Repositories | null = null;

// Single entry point to the data layer. With POSTEATE_API_URL set, data comes
// from the Go API; without it, from in-memory mocks that follow the same contract.
export function getRepositories(): Repositories {
  repositories ??= serverEnv.apiBaseUrl
    ? createHttpRepositories(serverEnv.apiBaseUrl, serverEnv.apiTimeoutMs)
    : createMockRepositories();
  return repositories;
}
