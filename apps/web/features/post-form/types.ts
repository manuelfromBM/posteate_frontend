export type ContactMethod = "whatsapp" | "llamada" | "correo" | "otro";
export type ExpiryOption = "7d" | "14d" | "30d" | "custom" | "none";

export interface PostFormValues {
  categoryId?: string;
  subcategoryId?: string;
  proposingNewCategory: boolean;
  proposedCategoryName?: string;
  proposedSubcategoryName?: string;
  fallbackCategoryId?: string;

  title?: string;
  description?: string;

  comunaId?: string;
  sectorId?: string;

  attributes: Record<string, string | number | string[] | undefined>;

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
