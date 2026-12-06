import type { CategoriesApi } from "@/lib/api/categories-api";
import { mockCategoriesApi } from "@/lib/api/mock/mock-categories-api";
import { mockLocationsApi } from "@/lib/api/mock/mock-locations-api";
import { mockPostsApi } from "@/lib/api/mock/mock-posts-api";
import { httpCategoriesApi } from "@/lib/api/http/http-categories-api";
import { httpLocationsApi } from "@/lib/api/http/http-locations-api";
import { httpPostsApi } from "@/lib/api/http/http-posts-api";
import type { LocationsApi } from "@/lib/api/locations-api";
import type { PostsApi } from "@/lib/api/posts-api";
import { env } from "@/lib/config/env";

/**
 * Single switch for the whole app: flip NEXT_PUBLIC_USE_MOCKS=false once the
 * Go backend is reachable. Nothing outside this file should import a mock or
 * http implementation directly.
 */
export const categoriesApi: CategoriesApi = env.useMocks ? mockCategoriesApi : httpCategoriesApi;
export const locationsApi: LocationsApi = env.useMocks ? mockLocationsApi : httpLocationsApi;
export const postsApi: PostsApi = env.useMocks ? mockPostsApi : httpPostsApi;
