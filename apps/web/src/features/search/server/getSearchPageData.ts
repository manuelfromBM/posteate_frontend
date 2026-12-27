import "server-only";

import { getRepositories, isBadRequest, type CommuneFacet, type PostSearchFilters } from "@/data";
import type { Category, Commune, Page, Post } from "@/domain";

import {
  getDiscoverySections,
  showsDiscovery,
  type DiscoverySection,
} from "../discovery/getDiscoverySections";
import type { SearchState } from "../lib/searchState";

export const SEARCH_PAGE_SIZE = 12;

export interface SearchPageData {
  results: Page<Post>;
  communes: Commune[];
  categories: Category[];
  // Only loaded for the map view.
  communeFacets: CommuneFacet[] | null;
  // Browsing carousels; empty once the person searches or picks a category.
  discovery: DiscoverySection[];
  // The API rejected the filters (400); the page shows a notice instead of failing.
  rejected: boolean;
}

const REJECTED = Symbol("rejected");

// Turns a 400 from the API into a marker, so one rejected call does not fail the page.
const orRejected = <T>(request: Promise<T>): Promise<T | typeof REJECTED> =>
  request.catch((error: unknown) => {
    if (isBadRequest(error)) return REJECTED;
    throw error;
  });

export async function getSearchPageData(state: SearchState): Promise<SearchPageData> {
  const { posts, catalog } = getRepositories();
  const filters: PostSearchFilters = {
    text: state.q,
    communeSlugs: state.communes,
    categorySlugs: state.categories,
    // The map lists only posts with a location, and its commune counts match that list.
    withLocation: state.view === "map",
  };

  const [communes, categories] = await Promise.all([
    catalog.listCommunes(),
    catalog.listCategories(),
  ]);

  const [results, communeFacets, discovery] = await Promise.all([
    orRejected(posts.search({ ...filters, cursor: state.cursor, limit: SEARCH_PAGE_SIZE })),
    state.view === "map" ? orRejected(posts.countByCommune(filters)) : Promise.resolve(null),
    showsDiscovery(state)
      ? orRejected(getDiscoverySections(state, categories, communes))
      : Promise.resolve([]),
  ]);

  if (results === REJECTED) {
    return {
      results: { items: [], nextCursor: null },
      communes,
      categories,
      communeFacets: null,
      discovery: [],
      rejected: true,
    };
  }

  return {
    results,
    communes,
    categories,
    communeFacets: communeFacets === REJECTED ? null : communeFacets,
    discovery: discovery === REJECTED ? [] : discovery,
    rejected: false,
  };
}
