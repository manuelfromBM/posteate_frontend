import Link from "next/link";

import styles from "./FilterNotice.module.css";

interface FilterNoticeProps {
  // Where "Quitar filtros" goes: the same page with no filters.
  resetHref: string;
}

// Shown when the API rejects the current filters (HTTP 400) instead of failing the page.
export function FilterNotice({ resetHref }: FilterNoticeProps) {
  return (
    <div className={styles.notice} role="status">
      <p className={styles.text}>
        No pudimos aplicar estos filtros. Prueba con menos comunas o vuelve a empezar.
      </p>
      <Link href={resetHref} className={styles.reset}>
        Quitar filtros
      </Link>
    </div>
  );
}
