import type { Post } from "@/lib/types/post";
import type { PostsApi } from "@/lib/api/posts-api";
import { MOCK_POSTS } from "@/lib/mocks/posts.mock";

const FAKE_LATENCY_MS = 400;
const DEFAULT_VALIDITY_DAYS = 15;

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
  async getPost(slug) {
    return delay(MOCK_POSTS.find((post) => post.slug === slug) ?? null);
  },
  async createPost(draft) {
    const { images, expiresAt, ...rest } = draft;
    const now = new Date();

    const post: Post = {
      ...rest,
      id: crypto.randomUUID(),
      slug: `${slugify(draft.title)}-${Math.floor(Math.random() * 1000)}`,
      status: "activo",
      imageUrls: images.map((file) => URL.createObjectURL(file)),
      createdAt: now.toISOString(),
      expiresAt: expiresAt ?? new Date(now.getTime() + DEFAULT_VALIDITY_DAYS * 86_400_000).toISOString(),
    };

    console.info("[mock] publicación creada", post);

    return delay(post);
  },
};
