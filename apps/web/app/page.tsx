import type { Metadata } from "next";

import { FeedPage, parseFeedState, type RawFeedParams } from "@/features/feed";

interface PageProps {
  searchParams: Promise<RawFeedParams>;
}

export const metadata: Metadata = {
  // The root layout appends " · Posteate".
  title: "Lo nuevo en tu zona",
  description:
    "Lo último publicado en Melipilla y alrededores: arriendos, empleos, servicios, eventos y más.",
};

export default async function Page({ searchParams }: PageProps) {
  return <FeedPage state={parseFeedState(await searchParams)} />;
}
