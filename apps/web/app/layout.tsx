import type { Metadata, Viewport } from "next";

import { SiteBottomNav, SiteHeader } from "@/features/navigation";
import { publicEnv } from "@/shared/config/publicEnv";

import "../styles/global.css";

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: { default: "Posteate", template: "%s · Posteate" },
};

// "cover" lets the mobile bottom nav pad itself with the safe-area insets.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL">
      <body>
        <SiteHeader />
        {children}
        <SiteBottomNav />
      </body>
    </html>
  );
}
