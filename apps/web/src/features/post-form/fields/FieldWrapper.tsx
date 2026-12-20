import type { ReactNode } from "react";
import styles from "./Field.module.css";

interface FieldWrapperProps {
  label: string;
  required: boolean;
  helperText?: string;
  error?: string;
  children: ReactNode;
}

export function FieldWrapper({ label, required, helperText, error, children }: FieldWrapperProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      {children}
      {error ? (
        <p className={styles.error}>{error}</p>
      ) : helperText ? (
        <p className={styles.helper}>{helperText}</p>
      ) : null}
    </div>
  );
}
