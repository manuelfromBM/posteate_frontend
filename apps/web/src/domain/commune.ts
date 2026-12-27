import type { LatLng } from "./geo";

export interface Commune {
  id: string;
  slug: string;
  name: string;
  // Approximate center of the commune, used to frame the map and place the
  // commune pins. A post's own place, if any, is its optional `location`.
  center: LatLng;
}

// Most communes a visitor can filter by at once. Keeps URLs and API queries bounded.
export const MAX_SELECTED_COMMUNES = 20;

// Drops duplicates and anything past the limit, e.g. from a hand-edited or crawled URL.
export const limitCommuneSlugs = (slugs: string[]): string[] =>
  [...new Set(slugs)].slice(0, MAX_SELECTED_COMMUNES);

export const isCommuneLimitReached = (selected: string[]): boolean =>
  selected.length >= MAX_SELECTED_COMMUNES;

// Adds or removes a commune. Adding past the limit leaves the selection unchanged.
export function toggleCommune(selected: string[], slug: string): string[] {
  if (selected.includes(slug)) return selected.filter((s) => s !== slug);
  return isCommuneLimitReached(selected) ? selected : [...selected, slug];
}
