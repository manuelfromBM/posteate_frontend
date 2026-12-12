import "server-only";

import { isListedCategory, type Category, type Commune } from "@/domain";

import type { CatalogRepository } from "../repositories";
import type { ApiClient } from "./apiClient";

// Communes and categories change rarely, so they are cached briefly instead of
// being fetched on every page load.
const CATALOG_REVALIDATE_SECONDS = 300;

interface ItemsResponse<T> {
  items: T[];
}

export class HttpCatalogRepository implements CatalogRepository {
  constructor(private readonly api: ApiClient) {}

  async listCommunes(): Promise<Commune[]> {
    const body = await this.api.get<ItemsResponse<Commune>>("/communes", {
      revalidate: CATALOG_REVALIDATE_SECONDS,
    });
    return body.items ?? [];
  }

  async listCategories(): Promise<Category[]> {
    const body = await this.api.get<ItemsResponse<Category>>("/categories", {
      revalidate: CATALOG_REVALIDATE_SECONDS,
    });
    // The backend should already return only listable categories; filter anyway
    // so a rejected or merged one never reaches a menu.
    return (body.items ?? []).filter(isListedCategory);
  }
}
