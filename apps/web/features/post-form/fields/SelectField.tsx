import type { FieldOption, FieldSchema } from "@/lib/types/field-schema";
import { FieldWrapper } from "./FieldWrapper";
import styles from "./Field.module.css";

interface SelectFieldProps {
  field: Pick<FieldSchema, "label" | "required" | "helperText" | "placeholder"> & {
    options?: FieldOption[];
  };
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
}

export function SelectField({ field, value, onChange, error }: SelectFieldProps) {
  return (
    <FieldWrapper label={field.label} required={field.required} helperText={field.helperText} error={error}>
      <select
        className={`${styles.input} ${error ? styles.inputError : ""}`}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="" disabled>
          {field.placeholder ?? "Selecciona una opción..."}
        </option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}
