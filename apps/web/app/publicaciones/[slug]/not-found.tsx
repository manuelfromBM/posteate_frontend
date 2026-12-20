import Link from "next/link";
import styles from "@/features/published-post/PostMessage.module.css";

export default function PublicacionNotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Esta publicación no está disponible</h1>
        <p className={styles.text}>Puede que haya vencido, que su autor la haya cerrado o que el enlace esté mal escrito.</p>
        <Link href="/publish" className={styles.button}>
          Crear una publicación
        </Link>
      </div>
    </main>
  );
}
