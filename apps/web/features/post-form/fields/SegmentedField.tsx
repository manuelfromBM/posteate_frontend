import type { FieldOption, FieldSchema } from "@/lib/types/field-schema";
import { FieldWrapper } from "./FieldWrapper";
import styles from "./SegmentedField.module.css";

interface SegmentedFieldProps {
  field: Pick<FieldSchema, "label" | "required" | "helperText"> & { options?: FieldOption[] };
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
}

export function SegmentedField({ field, value, onChange, error }: SegmentedFieldProps) {
  return (
    <FieldWrapper label={field.label} required={field.required} helperText={field.helperText} error={error}>
      <div className={styles.row}>
        {field.options?.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`${styles.option} ${selected ? styles.optionSelected : ""}`}
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
            >
              <span className={styles.radio} data-checked={selected} />
              {option.label}
            </button>
          );
        })}
      </div>
    </FieldWrapper>
  );
}
