import type { Metadata } from "next";

import { ForgotPasswordPage } from "@/features/auth";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  robots: { index: false },
};

export default function Page() {
  return <ForgotPasswordPage />;
}
