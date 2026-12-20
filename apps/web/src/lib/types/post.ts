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

export type ContactMethod = "whatsapp" | "llamada" | "correo" | "otro";

export interface PostContact {
  method: ContactMethod;
  value: string;
}

export type AttributeValue = string | number | boolean | string[];

export interface PostDraft {
  title: string;
  description: string;
  categoryId: string;
  subcategoryId?: string;
  regionId: string;
  comunaId: string;
  sectorId?: string;
  /** Only answered fields, already typed (numbers as numbers, booleans as booleans). */
  attributes: Record<string, AttributeValue>;
  images: File[];
  contact?: PostContact;
  /** ISO 8601. Omitted → the backend applies its default validity. */
  expiresAt?: string;
}

export interface Post extends Omit<PostDraft, "images" | "expiresAt"> {
  id: string;
  slug: string;
  status: "activo" | "pausado" | "resuelto" | "expirado";
  imageUrls: string[];
  createdAt: string;
  expiresAt: string;
}
