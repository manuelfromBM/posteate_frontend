import type { ContactMethod } from "@/lib/types/post";

export type { ContactMethod };

/** The backend caps a post's validity at 90 days, so there's no "never expires". */
export type ExpiryOption = "7d" | "14d" | "30d" | "custom";

export const MAX_EXPIRY_DAYS = 90;

export interface PostFormValues {
  categoryId?: string;
  subcategoryId?: string;
  proposingNewCategory: boolean;
  proposedCategoryName?: string;
  proposedSubcategoryName?: string;
  fallbackCategoryId?: string;

  title?: string;
  description?: string;

  regionId?: string;
  comunaId?: string;
  sectorId?: string;

  attributes: Record<string, string | number | boolean | string[] | undefined>;

  images: File[];

  contactMethod?: ContactMethod;
  contactValue?: string;

  expiryOption: ExpiryOption;
  expiresAt?: string;

  confirmed: boolean;
}

export const POST_FORM_DEFAULT_VALUES: PostFormValues = {
  proposingNewCategory: false,
  attributes: {},
  images: [],
  expiryOption: "30d",
  confirmed: false,
};
