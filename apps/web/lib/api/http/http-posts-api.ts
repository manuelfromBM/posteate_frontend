import type { Post, PostDraft } from "@/lib/types/post";
import type { PostsApi } from "@/lib/api/posts-api";
import { env } from "@/lib/config/env";
import { HttpError } from "@/lib/http/http-client";

export const httpPostsApi: PostsApi = {
  async createPost(draft: PostDraft) {
    const { images, ...rest } = draft;
    const formData = new FormData();
    formData.append("data", JSON.stringify(rest));
    images.forEach((file) => formData.append("images", file));

    const response = await fetch(`${env.apiBaseUrl}/posts`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new HttpError(response.status, "POST /posts failed");
    }

    return (await response.json()) as Post;
  },
};
