"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

// Pure client modules, not the feature index: keeps server code out of the bundle.
import { AUTH_PATHS, LOGIN_PATH } from "@/features/auth/lib/paths";
import { signOut, useSession } from "@/features/auth/lib/session";
import { FEED_PATH } from "@/features/feed/lib/feedState";

import { isActivePath } from "./activePath";

export type AccountAction =
  | { kind: "signIn"; href: string; active: boolean }
  | {
      kind: "signOut";
      firstName: string;
      signingOut: boolean;
      onSignOut: () => Promise<void>;
    };

// "Ingresar" for visitors, "Salir" once signed in. Shared by the header and the
// mobile bottom nav so both stay in sync. Only publishing needs an account, so
// this never blocks browsing.
export function useAccountAction(): AccountAction {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  if (session.status === "authenticated") {
    return {
      kind: "signOut",
      firstName: session.user.firstName,
      signingOut,
      onSignOut: async () => {
        setSigningOut(true);
        await signOut();
        setSigningOut(false);
        router.replace(FEED_PATH);
      },
    };
  }

  // Also returned while the session is loading, so the UI never jumps for
  // anonymous visitors.
  return { kind: "signIn", href: LOGIN_PATH, active: isActivePath(pathname, AUTH_PATHS) };
}
