import type { Metadata } from "next";

import { VerifyEmailPage } from "@/features/auth";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Confirma tu correo",
  // The URL carries the email address: keep it out of search engines and referrers.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({ searchParams }: PageProps) {
  const { email } = await searchParams;
  return <VerifyEmailPage email={typeof email === "string" ? email : ""} />;
}
