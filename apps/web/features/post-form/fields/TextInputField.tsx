import type { FieldSchema } from "@/lib/types/field-schema";
import { FieldWrapper } from "./FieldWrapper";
import styles from "./Field.module.css";

interface TextInputFieldProps {
  field: FieldSchema;
  value: string | number | undefined;
  onChange: (value: string | number | undefined) => void;
  error?: string;
}

const INPUT_TYPES: Partial<Record<FieldSchema["kind"], string>> = {
  number: "number",
  currency: "number",
  date: "date",
  datetime: "datetime-local",
  url: "url",
};

export function TextInputField({ field, value, onChange, error }: TextInputFieldProps) {
  const isTextarea = field.kind === "textarea";
  const isNumeric = field.kind === "number" || field.kind === "currency";

  if (isTextarea) {
    return (
      <FieldWrapper label={field.label} required={field.required} helperText={field.helperText} error={error}>
        <textarea
          className={`${styles.input} ${styles.textarea} ${error ? styles.inputError : ""}`}
          placeholder={field.placeholder}
          maxLength={field.validation?.maxLength}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      </FieldWrapper>
    );
  }

  return (
    <FieldWrapper label={field.label} required={field.required} helperText={field.helperText} error={error}>
      <div className={styles.inputWithUnit}>
        {field.kind === "currency" && <span className={styles.currencyPrefix}>$</span>}
        <input
          className={`${styles.input} ${field.kind === "currency" ? styles.currencyInput : ""} ${
            error ? styles.inputError : ""
          }`}
          type={INPUT_TYPES[field.kind] ?? "text"}
          placeholder={field.placeholder}
          min={field.validation?.min}
          max={field.validation?.max}
          maxLength={field.validation?.maxLength}
          value={value ?? ""}
          onChange={(event) =>
            onChange(isNumeric ? (event.target.value === "" ? undefined : Number(event.target.value)) : event.target.value)
          }
        />
        {field.unit && <span className={styles.unit}>{field.unit}</span>}
      </div>
    </FieldWrapper>
  );
}
