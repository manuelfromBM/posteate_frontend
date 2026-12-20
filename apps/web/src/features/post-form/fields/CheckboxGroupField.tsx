import type { FieldOption, FieldSchema } from "@/lib/types/field-schema";
import { FieldWrapper } from "./FieldWrapper";
import styles from "./CheckboxGroupField.module.css";

interface CheckboxGroupFieldProps {
  field: Pick<FieldSchema, "label" | "required" | "helperText"> & { options?: FieldOption[] };
  value: string[] | undefined;
  onChange: (value: string[]) => void;
  error?: string;
}

export function CheckboxGroupField({ field, value, onChange, error }: CheckboxGroupFieldProps) {
  const selected = value ?? [];

  function toggle(optionValue: string) {
    onChange(
      selected.includes(optionValue)
        ? selected.filter((item) => item !== optionValue)
        : [...selected, optionValue],
    );
  }

  return (
    <FieldWrapper
      label={field.label}
      required={field.required}
      helperText={field.helperText ?? "Puedes marcar varias"}
      error={error}
    >
      <div className={styles.grid}>
        {field.options?.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              className={`${styles.option} ${checked ? styles.optionChecked : ""}`}
              onClick={() => toggle(option.value)}
              aria-pressed={checked}
            >
              <span className={styles.checkbox} data-checked={checked} />
              {option.label}
            </button>
          );
        })}
      </div>
    </FieldWrapper>
  );
}
