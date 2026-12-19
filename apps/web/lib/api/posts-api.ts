import type { Post, PostDraft } from "@/lib/types/post";

export interface PostsApi {
  createPost(draft: PostDraft): Promise<Post>;
  /** Null when the post doesn't exist or is no longer public (expired, paused...). */
  getPost(slug: string): Promise<Post | null>;
}
