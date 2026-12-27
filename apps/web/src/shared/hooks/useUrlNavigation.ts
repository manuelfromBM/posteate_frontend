"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";

// Client-side navigation to another URL state (filters, view), keeping the scroll
// position and exposing the pending state while the server renders the new page.
// Filters use this from buttons instead of links, so crawlers do not follow every
// filter combination.
export function useUrlNavigation() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    (href: string) => startTransition(() => router.push(href, { scroll: false })),
    [router],
  );

  return { navigate, isPending };
}
