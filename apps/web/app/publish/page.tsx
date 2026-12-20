import type { Metadata } from "next";

import { PostForm } from "@/features/post-form/PostForm";

export const metadata: Metadata = {
  title: "Publicar",
  robots: { index: false },
};

export default function Page() {
  return <PostForm />;
}
