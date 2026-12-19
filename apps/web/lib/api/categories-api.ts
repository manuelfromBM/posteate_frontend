import type { Category } from "@/lib/types/category";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { ProposedCategory, ProposedCategoryReviewStatus } from "@/lib/types/post";

export interface CategoriesApi {
  listCategories(): Promise<Category[]>;
  getFieldSchema(categoryId: string): Promise<FieldSchema[]>;
  /** Registers a category proposal for review; it doesn't create the category. */
  proposeCategory(proposal: ProposedCategory): Promise<ProposedCategoryReviewStatus>;
}
