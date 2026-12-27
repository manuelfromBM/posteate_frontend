"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { HomeIcon, LogOutIcon, PlusIcon, SearchIcon, UserIcon } from "@/shared/ui/icons";

import { isActivePath, type NavItem } from "../lib/activePath";
import { useAccountAction } from "../lib/useAccountAction";
import styles from "./BottomNav.module.css";

interface BottomNavProps {
  // Passed in by SiteBottomNav: navItems imports feature indexes with server
  // code, so this Client Component must not import it.
  feed: NavItem;
  search: NavItem;
  publish: { href: string; label: string };
}

// Mobile tab bar fixed to the bottom edge, within thumb reach. Shown only on
// narrow screens (see the CSS); on wider screens the header holds these links.
export function BottomNav({ feed, search, publish }: BottomNavProps) {
  const pathname = usePathname();
  const account = useAccountAction();

  const current = (paths: string[]) => (isActivePath(pathname, paths) ? "page" : undefined);

  return (
    <>
      {/* Keeps the end of the page from hiding behind the fixed bar. */}
      <div className={styles.spacer} aria-hidden />

      <nav aria-label="Principal móvil" className={styles.bar}>
        <ul className={styles.items}>
          <li>
            <Link href={feed.href} className={styles.item} aria-current={current(feed.activeFor)}>
              <HomeIcon size={22} />
              <span>{feed.label}</span>
            </Link>
          </li>
          <li>
            <Link
              href={search.href}
              className={styles.item}
              aria-current={current(search.activeFor)}
            >
              <SearchIcon size={22} />
              <span>{search.label}</span>
            </Link>
          </li>
          <li>
            <Link
              href={publish.href}
              className={`${styles.item} ${styles.publish}`}
              aria-current={current([publish.href])}
            >
              <span className={styles.publishMark}>
                <PlusIcon size={22} />
              </span>
              <span>{publish.label}</span>
            </Link>
          </li>
          <li>
            {account.kind === "signOut" ? (
              <button
                type="button"
                className={`${styles.item} ${styles.itemButton}`}
                onClick={account.onSignOut}
                disabled={account.signingOut}
                aria-busy={account.signingOut}
                aria-label={`Cerrar la sesión de ${account.firstName}`}
              >
                <LogOutIcon size={22} />
                <span>{account.signingOut ? "Saliendo…" : "Salir"}</span>
              </button>
            ) : (
              <Link
                href={account.href}
                className={styles.item}
                aria-current={account.active ? "page" : undefined}
              >
                <UserIcon size={22} />
                <span>Ingresar</span>
              </Link>
            )}
          </li>
        </ul>
      </nav>
    </>
  );
}
