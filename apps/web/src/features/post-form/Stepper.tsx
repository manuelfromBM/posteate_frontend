import { Check } from "lucide-react";
import styles from "./Stepper.module.css";

interface StepperProps {
  steps: { id: string; label: string }[];
  activeIndex: number;
}

export function Stepper({ steps, activeIndex }: StepperProps) {
  return (
    <nav className={styles.track} aria-label="Progreso de la publicación">
      {steps.map((step, index) => {
        const isDone = index < activeIndex;
        const isActive = index === activeIndex;
        const state = isDone ? "done" : isActive ? "active" : "pending";

        return (
          <div key={step.id} className={styles.node}>
            <span className={styles.circle} data-state={state}>
              {isDone ? <Check size={14} strokeWidth={3} /> : index + 1}
            </span>
            <span className={styles.label} data-state={state}>
              {step.label}
            </span>
            {index < steps.length - 1 && <span className={styles.connector} data-done={isDone} />}
          </div>
        );
      })}
    </nav>
  );
}
