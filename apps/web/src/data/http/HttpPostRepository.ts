import "server-only";

import type { Page, Post } from "@/domain";

import type {
  CommuneFacet,
  PostRepository,
  PostSearchFilters,
  PostSearchQuery,
} from "../repositories";
import { ApiError, type ApiClient, type QueryValue } from "./apiClient";

interface ItemsResponse<T> {
  items: T[];
}

interface PageResponse<T> extends ItemsResponse<T> {
  nextCursor: string | null;
}

// Filters shared by GET /posts and GET /posts/commune-counts.
const filterQuery = ({
  text,
  categorySlugs,
  withLocation,
}: PostSearchFilters): Record<string, QueryValue> => ({
  q: text.trim(),
  category: categorySlugs,
  withLocation: withLocation ? true : undefined,
});

// Backed by the Go API. Follows apps/web/contrato_search.txt: the backend owns
// ranking, the "active only" rule and the cursor; the web never builds cursors.
export class HttpPostRepository implements PostRepository {
  constructor(private readonly api: ApiClient) {}

  async search({ cursor, limit, sort = "relevance", ...filters }: PostSearchQuery): Promise<Page<Post>> {
    const body = await this.api.get<PageResponse<Post>>("/posts", {
      query: {
        ...filterQuery(filters),
        commune: filters.communeSlugs,
        sort,
        limit,
        cursor,
      },
    });
    return { items: body.items ?? [], nextCursor: body.nextCursor ?? null };
  }

  async getById(id: string): Promise<Post | null> {
    try {
      return await this.api.get<Post>(`/posts/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  }

  async listRelated(postId: string, limit: number): Promise<Post[]> {
    const body = await this.api.get<ItemsResponse<Post>>(
      `/posts/${encodeURIComponent(postId)}/related`,
      { query: { limit } },
    );
    return body.items ?? [];
  }

  async countByCommune(filters: PostSearchFilters): Promise<CommuneFacet[]> {
    // The commune filter is intentionally not sent: the map shows every commune.
    const body = await this.api.get<ItemsResponse<CommuneFacet>>("/posts/commune-counts", {
      query: filterQuery(filters),
    });
    return body.items ?? [];
  }
}
