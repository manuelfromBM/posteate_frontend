/**
 * A field schema is the contract between backend and frontend for "what does
 * a post in category X need to ask". The frontend never hardcodes a form per
 * category — it renders whatever fields the active category's schema lists,
 * through a fixed library of field-kind components.
 */
export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "currency"
  | "date"
  | "datetime"
  | "url"
  | "boolean"
  | "select"
  | "card-select"
  | "segmented"
  | "checkbox-group";

export interface FieldOption {
  value: string;
  label: string;
  description?: string;
}

export interface FieldValidation {
  min?: number;
  max?: number;
  maxLength?: number;
}

export interface FieldSchema {
  key: string;
  kind: FieldKind;
  label: string;
  placeholder?: string;
  helperText?: string;
  required: boolean;
  options?: FieldOption[];
  validation?: FieldValidation;
  unit?: string;
}
