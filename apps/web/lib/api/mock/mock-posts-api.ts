import type { Post, PostDraft } from "@/lib/types/post";
import type { PostsApi } from "@/lib/api/posts-api";

const FAKE_LATENCY_MS = 400;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "publicacion"
  );
}

export const mockPostsApi: PostsApi = {
  async createPost(draft: PostDraft) {
    const { images, ...rest } = draft;

    const post: Post = {
      ...rest,
      id: crypto.randomUUID(),
      slug: `${slugify(draft.title)}-${Math.floor(Math.random() * 1000)}`,
      status: "activo",
      proposedCategoryReviewStatus: draft.proposedCategory ? "pending" : undefined,
      imageUrls: images.map((file) => URL.createObjectURL(file)),
      createdAt: new Date().toISOString(),
    };

    console.info("[mock] publicación creada", post);

    return delay(post);
  },
};
