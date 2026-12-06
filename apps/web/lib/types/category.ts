export type IconKey =
  | "home"
  | "shopping-bag"
  | "car"
  | "briefcase"
  | "wrench"
  | "party-popper"
  | "paw-print"
  | "search"
  | "tag"
  | "megaphone"
  | "newspaper"
  | "sparkles";

export interface Subcategory {
  id: string;
  slug: string;
  name: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: IconKey;
  subcategories: Subcategory[];
}
