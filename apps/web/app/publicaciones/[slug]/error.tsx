"use client";

import styles from "@/features/published-post/PostMessage.module.css";

export default function PublicacionError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className={styles.page}>
      <div className={styles.card} role="alert">
        <h1 className={styles.title}>No pudimos cargar la publicación</h1>
        <p className={styles.text}>Hubo un problema al conectarnos con el servidor. Intenta de nuevo en unos segundos.</p>
        <button type="button" className={styles.button} onClick={() => retry()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
