import type { ReactNode } from "react";
import type { FieldOption, FieldSchema } from "@/lib/types/field-schema";
import { FieldWrapper } from "./FieldWrapper";
import styles from "./CardSelectField.module.css";

interface CardSelectOption extends FieldOption {
  icon?: ReactNode;
}

interface CardSelectFieldProps {
  field: Pick<FieldSchema, "label" | "required" | "helperText"> & { options?: CardSelectOption[] };
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
}

export function CardSelectField({ field, value, onChange, error }: CardSelectFieldProps) {
  return (
    <FieldWrapper label={field.label} required={field.required} helperText={field.helperText} error={error}>
      <div className={styles.grid}>
        {field.options?.map((option, index) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`${styles.card} ${selected ? styles.cardSelected : ""}`}
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
            >
              {option.icon ? (
                <span className={styles.cardIcon}>{option.icon}</span>
              ) : (
                <span className={styles.cardIndex}>{String(index + 1).padStart(2, "0")}</span>
              )}
              <span className={styles.cardBody}>
                <span className={styles.cardTitle}>{option.label}</span>
                {option.description && <span className={styles.cardDescription}>{option.description}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </FieldWrapper>
  );
}
