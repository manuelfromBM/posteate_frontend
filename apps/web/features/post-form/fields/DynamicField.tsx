import { Controller, useFormContext } from "react-hook-form";
import type { FieldSchema } from "@/lib/types/field-schema";
import { TextInputField } from "./TextInputField";
import { SelectField } from "./SelectField";
import { CardSelectField } from "./CardSelectField";
import { SegmentedField } from "./SegmentedField";
import { CheckboxGroupField } from "./CheckboxGroupField";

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
      rules={{ required: field.required }}
      render={({ field: controllerField, fieldState }) => {
        const error = fieldState.error?.message ?? (fieldState.error ? "Este campo es obligatorio" : undefined);

        switch (field.kind) {
          case "text":
          case "textarea":
          case "number":
          case "currency":
          case "date":
            return (
              <TextInputField
                field={field}
                value={controllerField.value}
                onChange={controllerField.onChange}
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
