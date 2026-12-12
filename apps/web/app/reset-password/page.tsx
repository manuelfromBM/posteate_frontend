import type { Metadata } from "next";

import { ResetPasswordPage } from "@/features/auth";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Nueva contraseña",
  // The URL carries a one-time token: keep it out of search engines and referrers.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({ searchParams }: PageProps) {
  const { token } = await searchParams;
  return <ResetPasswordPage token={typeof token === "string" && token ? token : null} />;
}
