import type { CategoriesApi } from "@/lib/api/categories-api";
import {
  MOCK_CATEGORIES,
  MOCK_CATEGORY_FIELD_SCHEMAS,
} from "@/lib/mocks/categories.mock";

const FAKE_LATENCY_MS = 250;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

export const mockCategoriesApi: CategoriesApi = {
  async listCategories() {
    return delay(MOCK_CATEGORIES);
  },
  async getFieldSchema(categoryId) {
    return delay(MOCK_CATEGORY_FIELD_SCHEMAS[categoryId] ?? []);
  },
  async proposeCategory(proposal) {
    console.info("[mock] categoría propuesta", proposal);
    return delay("pending" as const);
  },
};
