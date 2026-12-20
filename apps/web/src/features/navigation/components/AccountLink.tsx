"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

// Pure client modules, not the feature index: keeps server code out of the bundle.
import { AUTH_PATHS, LOGIN_PATH } from "@/features/auth/lib/paths";
import { signOut, useSession } from "@/features/auth/lib/session";
import { FEED_PATH } from "@/features/feed/lib/feedState";

import { isActivePath } from "../lib/activePath";
import styles from "./SiteHeader.module.css";

// "Ingresar" for visitors, "Salir" once signed in. Only publishing needs an
// account, so this stays small and never blocks browsing.
export function AccountLink() {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  if (session.status === "authenticated") {
    const onSignOut = async () => {
      setSigningOut(true);
      await signOut();
      setSigningOut(false);
      router.replace(FEED_PATH);
    };
    return (
      <button
        type="button"
        className={`${styles.link} ${styles.linkButton}`}
        onClick={onSignOut}
        disabled={signingOut}
        aria-busy={signingOut}
        title={`Cerrar la sesión de ${session.user.firstName}`}
      >
        {signingOut ? "Saliendo…" : "Salir"}
      </button>
    );
  }

  // Also shown while the session is loading, so the header never jumps for
  // anonymous visitors.
  return (
    <Link
      href={LOGIN_PATH}
      className={styles.link}
      aria-current={isActivePath(pathname, AUTH_PATHS) ? "page" : undefined}
    >
      Ingresar
    </Link>
  );
}
