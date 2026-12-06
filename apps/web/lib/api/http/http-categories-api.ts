import type { Category } from "@/lib/types/category";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { CategoriesApi } from "@/lib/api/categories-api";
import { httpClient } from "@/lib/http/http-client";

/**
 * Talks to the real Go/Gin backend. Endpoints are the agreed contract, not
 * yet confirmed against the backend implementation — adjust paths/shapes
 * here once it exists, nothing else in the app should need to change.
 */
export const httpCategoriesApi: CategoriesApi = {
  listCategories() {
    return httpClient.get<Category[]>("/categories");
  },
  getFieldSchema(categoryId) {
    return httpClient.get<FieldSchema[]>(`/categories/${categoryId}/schema`);
  },
};
