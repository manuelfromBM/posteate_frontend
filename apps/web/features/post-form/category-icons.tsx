import {
  Home,
  ShoppingBag,
  Car,
  Briefcase,
  Wrench,
  PartyPopper,
  PawPrint,
  Search,
  Tag,
  Megaphone,
  Newspaper,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { IconKey } from "@/lib/types/category";

export const CATEGORY_ICONS: Record<IconKey, LucideIcon> = {
  home: Home,
  "shopping-bag": ShoppingBag,
  car: Car,
  briefcase: Briefcase,
  wrench: Wrench,
  "party-popper": PartyPopper,
  "paw-print": PawPrint,
  search: Search,
  tag: Tag,
  megaphone: Megaphone,
  newspaper: Newspaper,
  sparkles: Sparkles,
};
