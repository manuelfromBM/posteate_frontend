import type { ReactNode } from "react";
import styles from "./StepSection.module.css";

interface StepSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function StepSection({ title, description, children }: StepSectionProps) {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
