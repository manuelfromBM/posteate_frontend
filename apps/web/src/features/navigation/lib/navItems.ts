import { FEED_PATH } from "@/features/feed";
import { POSTS_PATH } from "@/features/posts";
import { PUBLISH_PATH } from "@/features/publish";
import { SEARCH_PATH } from "@/features/search";

import type { NavItem } from "./activePath";

// Main navigation. Browsing needs no account, so every item is public.
// "/" matches only itself: isActivePath checks `${path}/`, which is "//".
export const FEED_ITEM: NavItem = { href: FEED_PATH, label: "Inicio", activeFor: [FEED_PATH] };

export const SEARCH_ITEM: NavItem = {
  href: SEARCH_PATH,
  label: "Explorar",
  activeFor: [SEARCH_PATH, POSTS_PATH],
};

// "Ingresar" / "Salir" depends on the session: see useAccountAction.
export const NAV_ITEMS: NavItem[] = [FEED_ITEM, SEARCH_ITEM];

export const PUBLISH_ITEM = { href: PUBLISH_PATH, label: "Publicar" } as const;

export const HOME_HREF = FEED_PATH;
