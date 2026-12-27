"use client";

import Link from "next/link";

import { useAccountAction } from "../lib/useAccountAction";
import styles from "./SiteHeader.module.css";

// Header version of the account action. See useAccountAction.
export function AccountLink() {
  const action = useAccountAction();

  if (action.kind === "signOut") {
    return (
      <button
        type="button"
        className={`${styles.link} ${styles.linkButton}`}
        onClick={action.onSignOut}
        disabled={action.signingOut}
        aria-busy={action.signingOut}
        title={`Cerrar la sesión de ${action.firstName}`}
      >
        {action.signingOut ? "Saliendo…" : "Salir"}
      </button>
    );
  }

  return (
    <Link
      href={action.href}
      className={styles.link}
      aria-current={action.active ? "page" : undefined}
    >
      Ingresar
    </Link>
  );
}
