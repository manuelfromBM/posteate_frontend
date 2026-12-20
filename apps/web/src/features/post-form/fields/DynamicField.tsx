import { Controller, useFormContext } from "react-hook-form";
import type { FieldSchema } from "@/lib/types/field-schema";
import { TextInputField } from "./TextInputField";
import { SelectField } from "./SelectField";
import { CardSelectField } from "./CardSelectField";
import { SegmentedField } from "./SegmentedField";
import { CheckboxGroupField } from "./CheckboxGroupField";

const BOOLEAN_OPTIONS = [
  { value: "true", label: "Sí" },
  { value: "false", label: "No" },
];

function isEmptyValue(value: unknown): boolean {
  return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
}

interface DynamicFieldProps {
  field: FieldSchema;
  name: string;
}

/**
 * Renders whichever field-kind component a FieldSchema asks for. This is the
 * one place that knows how a "kind" maps to a concrete UI component — the
 * rest of the form only ever deals with schemas, never with a fixed layout.
 */
export function DynamicField({ field, name }: DynamicFieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      // A custom check instead of `required`: `false` is a valid answer for a boolean field.
      rules={{ validate: (value) => !field.required || !isEmptyValue(value) || "Este campo es obligatorio" }}
      render={({ field: controllerField, fieldState }) => {
        const error = fieldState.error?.message ?? (fieldState.error ? "Este campo es obligatorio" : undefined);

        switch (field.kind) {
          case "text":
          case "textarea":
          case "number":
          case "currency":
          case "date":
          case "datetime":
          case "url":
            return (
              <TextInputField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={error}
              />
            );
          case "boolean":
            return (
              <SegmentedField
                field={{ ...field, options: BOOLEAN_OPTIONS }}
                value={controllerField.value === undefined ? undefined : String(controllerField.value)}
                onChange={(value) => controllerField.onChange(value === "true")}
                error={error}
              />
            );
          case "select":
            return (
              <SelectField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={error}
              />
            );
          case "card-select":
            return (
              <CardSelectField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={error}
              />
            );
          case "segmented":
            return (
              <SegmentedField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={error}
              />
            );
          case "checkbox-group":
            return (
              <CheckboxGroupField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
                error={error}
              />
            );
          default:
            return <></>;
        }
      }}
    />
  );
}
