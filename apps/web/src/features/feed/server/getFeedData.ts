import "server-only";

import { getRepositories, isBadRequest } from "@/data";
import type { Commune, Page, Post } from "@/domain";

import type { FeedState } from "../lib/feedState";

export const FEED_PAGE_SIZE = 12;

export interface FeedData {
  posts: Page<Post>;
  communes: Commune[];
  // The API rejected the filters (400); the page shows a notice instead of failing.
  rejected: boolean;
}

const EMPTY_PAGE: Page<Post> = { items: [], nextCursor: null };

// The feed is a relevance mix, not a chronological list (docs/IA/principles.md, §3):
// recency by original publication date plus information quality, within the
// communes the visitor picked. It is the search with no text and no category,
// so it follows the same ranking rules and needs no extra endpoint.
export async function getFeedData(state: FeedState): Promise<FeedData> {
  const { posts, catalog } = getRepositories();

  const communes = await catalog.listCommunes();
  const known = new Set(communes.map((c) => c.slug));

  try {
    const page = await posts.search({
      text: "",
      categorySlugs: [],
      // Unknown slugs in the URL are ignored instead of emptying the feed.
      communeSlugs: state.communes.filter((slug) => known.has(slug)),
      sort: "relevance",
      cursor: state.cursor,
      limit: FEED_PAGE_SIZE,
    });
    return { posts: page, communes, rejected: false };
  } catch (error) {
    if (isBadRequest(error)) return { posts: EMPTY_PAGE, communes, rejected: true };
    throw error;
  }
}
