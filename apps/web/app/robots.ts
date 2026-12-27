import type { MetadataRoute } from "next";

// Filtered pages carry the communes in the `commune` query parameter
// (features/feed/lib/feedState.ts, features/search/lib/searchState.ts). Their
// combinations are effectively unbounded, so crawlers skip them; the unfiltered
// feed, the search page and the posts stay crawlable. `*` is supported by the
// major crawlers (Google, Bing).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/*?commune=", "/*&commune="],
    },
  };
}
