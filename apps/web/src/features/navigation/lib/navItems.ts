import { FEED_PATH } from "@/features/feed";
import { POSTS_PATH } from "@/features/posts";
import { PUBLISH_PATH } from "@/features/publish";
import { SEARCH_PATH } from "@/features/search";

import type { NavItem } from "./activePath";

// Main navigation. Browsing needs no account, so every item is public.
export const NAV_ITEMS: NavItem[] = [
  // "/" matches only itself: isActivePath checks `${path}/`, which is "//".
  { href: FEED_PATH, label: "Inicio", activeFor: [FEED_PATH] },
  { href: SEARCH_PATH, label: "Explorar", activeFor: [SEARCH_PATH, POSTS_PATH] },
  // "Ingresar" / "Salir" depends on the session: see AccountLink.
];

export const PUBLISH_ITEM = { href: PUBLISH_PATH, label: "Publicar" } as const;

export const HOME_HREF = FEED_PATH;
