import type { Category } from "@/lib/types/category";
import type { FieldSchema } from "@/lib/types/field-schema";

export interface CategoriesApi {
  listCategories(): Promise<Category[]>;
  getFieldSchema(categoryId: string): Promise<FieldSchema[]>;
}
