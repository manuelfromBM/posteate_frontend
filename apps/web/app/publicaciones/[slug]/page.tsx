import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPostDetail } from "@/features/published-post/load-post-detail";
import { PostDetail } from "@/features/published-post/PostDetail";

interface PublicacionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PublicacionPageProps): Promise<Metadata> {
  const detail = await loadPostDetail((await params).slug);
  if (!detail) return { title: "Publicación no encontrada | Posteate" };

  const { post } = detail;
  const description = post.description.slice(0, 160);
  return {
    title: `${post.title} | Posteate`,
    description,
    openGraph: { title: post.title, description, images: post.imageUrls.slice(0, 1) },
  };
}

export default async function PublicacionPage({ params }: PublicacionPageProps) {
  const detail = await loadPostDetail((await params).slug);
  if (!detail) notFound();
  return <PostDetail {...detail} />;
}
