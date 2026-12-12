import type { ReactNode } from "react";

import { CheckIcon } from "@/shared/ui/icons";

import styles from "./Form.module.css";

interface SuccessStateProps {
  children: ReactNode;
  actions?: ReactNode;
}

// Shown in place of a form once it was submitted successfully.
export function SuccessState({ children, actions }: SuccessStateProps) {
  return (
    <div className={styles.success} role="status">
      <span className={styles.successIcon} aria-hidden>
        <CheckIcon size={24} />
      </span>
      <p className={styles.successText}>{children}</p>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}
