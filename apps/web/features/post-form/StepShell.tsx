import type { ReactNode } from "react";
import styles from "./StepShell.module.css";

interface StepShellProps {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  isSubmitting?: boolean;
}

export function StepShell({
  eyebrow,
  title,
  description,
  children,
  onBack,
  onNext,
  nextLabel = "Siguiente",
  isSubmitting,
}: StepShellProps) {
  return (
    <section className={styles.card}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      <div className={styles.divider} />
      <div className={styles.body}>{children}</div>
      <div className={styles.footer}>
        <button type="button" className={styles.buttonSecondary} onClick={onBack} disabled={!onBack}>
          ← Anterior
        </button>
        <button type="button" className={styles.buttonPrimary} onClick={onNext} disabled={isSubmitting}>
          {isSubmitting ? "Publicando..." : `${nextLabel} →`}
        </button>
      </div>
    </section>
  );
}
