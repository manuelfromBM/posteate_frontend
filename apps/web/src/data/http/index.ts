import "server-only";

import type { Repositories } from "../repositories";
import { createApiClient } from "./apiClient";
import { HttpCatalogRepository } from "./HttpCatalogRepository";
import { HttpPostRepository } from "./HttpPostRepository";

export { ApiError, isBadRequest } from "./apiClient";

export function createHttpRepositories(baseUrl: string, timeoutMs: number): Repositories {
  const api = createApiClient(baseUrl, timeoutMs);
  return {
    posts: new HttpPostRepository(api),
    catalog: new HttpCatalogRepository(api),
  };
}
