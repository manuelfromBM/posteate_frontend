import { Controller, useFormContext } from "react-hook-form";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { PostFormValues } from "@/features/post-form/types";
import { StepShell } from "@/features/post-form/StepShell";
import { StepSection } from "@/features/post-form/StepSection";
import { TextInputField } from "@/features/post-form/fields/TextInputField";
import { DynamicField } from "@/features/post-form/fields/DynamicField";

interface DetailsStepProps {
  categoryName: string;
  fields: FieldSchema[];
  onBack: () => void;
  onNext: () => void;
}

export function DetailsStep({ categoryName, fields, onBack, onNext }: DetailsStepProps) {
  const { control } = useFormContext<PostFormValues>();

  return (
    <StepShell
      eyebrow="Paso 2"
      title="Cuéntanos de qué se trata"
      description="Un título claro y una buena descripción hacen que tu publicación se encuentre más fácil."
      onBack={onBack}
      onNext={onNext}
    >
      <StepSection title="Datos básicos">
        <Controller
          name="title"
          control={control}
          rules={{ required: "El título es obligatorio" }}
          render={({ field, fieldState }) => (
            <TextInputField
              field={{
                key: "title",
                kind: "text",
                label: "Título",
                required: true,
                placeholder: "Ej: Bicicleta aro 26 en buen estado",
                validation: { maxLength: 80 },
              }}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          name="description"
          control={control}
          rules={{ required: "La descripción es obligatoria" }}
          render={({ field, fieldState }) => (
            <TextInputField
              field={{
                key: "description",
                kind: "textarea",
                label: "Descripción",
                required: true,
                placeholder: "Describe tu publicación con el mayor detalle posible...",
              }}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      </StepSection>

      {fields.length > 0 && (
        <StepSection
          title={`Detalles de ${categoryName.toLowerCase()}`}
          description="Estos datos son los que la gente usará para filtrar y encontrar tu publicación."
        >
          {fields.map((field) => (
            <DynamicField key={field.key} field={field} name={`attributes.${field.key}`} />
          ))}
        </StepSection>
      )}
    </StepShell>
  );
}
