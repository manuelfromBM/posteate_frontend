/**
 * What a user proposes when their category isn't in the list. The post goes
 * live immediately under `fallbackCategoryId`; the team review only decides
 * whether a new category/subcategory gets created out of it.
 */
export interface ProposedCategory {
  name: string;
  proposedSubcategoryName?: string;
  fallbackCategoryId: string;
}

export type ProposedCategoryReviewStatus = "pending" | "approved" | "rejected";

export interface PostDraft {
  title: string;
  description: string;
  categoryId: string;
  subcategoryId?: string;
  proposedCategory?: ProposedCategory;
  comunaId: string;
  sectorId?: string;
  attributes: Record<string, string | number | string[] | undefined>;
  images: File[];
  contact?: string;
  expiresAt?: string;
}

export interface Post extends Omit<PostDraft, "images"> {
  id: string;
  slug: string;
  status: "activo" | "pausado" | "resuelto" | "expirado";
  proposedCategoryReviewStatus?: ProposedCategoryReviewStatus;
  imageUrls: string[];
  createdAt: string;
}
