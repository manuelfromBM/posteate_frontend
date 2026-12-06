import type { Post, PostDraft } from "@/lib/types/post";

export interface PostsApi {
  createPost(draft: PostDraft): Promise<Post>;
}
