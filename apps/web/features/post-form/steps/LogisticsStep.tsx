import { useEffect, useMemo, useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { ImagePlus, X } from "lucide-react";
import type { Comuna, Sector } from "@/lib/types/location";
import type { ContactMethod, PostFormValues } from "@/features/post-form/types";
import { StepShell } from "@/features/post-form/StepShell";
import { StepSection } from "@/features/post-form/StepSection";
import { LocationPicker } from "@/features/post-form/location/LocationPicker";
import { TextInputField } from "@/features/post-form/fields/TextInputField";
import { SegmentedField } from "@/features/post-form/fields/SegmentedField";
import styles from "./LogisticsStep.module.css";

interface LogisticsStepProps {
  comunas: Comuna[];
  sectores: Sector[];
  allSectores: Sector[];
  onBack: () => void;
  onNext: () => void;
}

const CONTACT_METHOD_OPTIONS: { value: ContactMethod; label: string }[] = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "llamada", label: "Llamada telefónica" },
  { value: "correo", label: "Correo" },
  { value: "otro", label: "Otro" },
];

const CONTACT_VALUE_CONFIG: Record<ContactMethod, { label: string; placeholder: string }> = {
  whatsapp: { label: "Número de WhatsApp", placeholder: "+56 9 1234 5678" },
  llamada: { label: "Número de teléfono", placeholder: "+56 9 1234 5678" },
  correo: { label: "Correo electrónico", placeholder: "nombre@correo.cl" },
  otro: { label: "¿Cómo te contactan?", placeholder: "Ej: Instagram @mi_usuario" },
};

export function LogisticsStep({ comunas, sectores, allSectores, onBack, onNext }: LogisticsStepProps) {
  const { control, watch, setValue } = useFormContext<PostFormValues>();
  const images = watch("images");
  const contactMethod = watch("contactMethod");
  const expiryOption = watch("expiryOption");
  const inputRef = useRef<HTMLInputElement>(null);

  const previewUrls = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);

  useEffect(() => {
    return () => previewUrls.forEach((url) => URL.revokeObjectURL(url));
  }, [previewUrls]);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    setValue("images", [...images, ...Array.from(fileList)]);
  }

  function removeImage(index: number) {
    setValue(
      "images",
      images.filter((_, i) => i !== index),
    );
  }

  return (
    <StepShell
      eyebrow="Paso 3"
      title="Ubicación, fotos y contacto"
      description="Los últimos datos antes de revisar tu publicación."
      onBack={onBack}
      onNext={onNext}
    >
      <StepSection
        title="Ubicación"
        description="Esto ayuda a que la gente de tu zona encuentre tu publicación primero."
      >
        <LocationPicker comunas={comunas} sectores={sectores} allSectores={allSectores} />
      </StepSection>

      <StepSection title="Fotos" description="Las publicaciones con fotos generan muchas más respuestas.">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => addFiles(event.target.files)}
        />
        <button type="button" className={styles.dropzone} onClick={() => inputRef.current?.click()}>
          <ImagePlus size={24} />
          <span className={styles.dropzoneTitle}>Haz clic para subir fotos</span>
          <span>JPG o PNG, puedes elegir varias a la vez</span>
        </button>

        {images.length > 0 && (
          <div className={styles.previewGrid}>
            {previewUrls.map((url, index) => (
              <div key={url} className={styles.previewItem}>
                {/* next/image can't optimize blob: object URLs */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className={styles.previewImage} />
                <button type="button" className={styles.removeButton} onClick={() => removeImage(index)}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </StepSection>

      <StepSection
        title="Contacto y vigencia"
        description="Ambos son opcionales. Si no agregas un medio de contacto, igual podrán escribirte desde Posteate."
      >
        <SegmentedField
          field={{ label: "¿Cómo prefieres que te contacten?", required: false, options: CONTACT_METHOD_OPTIONS }}
          value={contactMethod}
          onChange={(value) => setValue("contactMethod", value as ContactMethod, { shouldValidate: true })}
        />

        {contactMethod && (
          <Controller
            name="contactValue"
            control={control}
            rules={{
              validate: (value, values) =>
                !values.contactMethod || !!value || "Completa este dato o quita el medio de contacto.",
            }}
            render={({ field, fieldState }) => (
              <TextInputField
                field={{
                  key: "contactValue",
                  kind: "text",
                  label: CONTACT_VALUE_CONFIG[contactMethod].label,
                  required: true,
                  placeholder: CONTACT_VALUE_CONFIG[contactMethod].placeholder,
                }}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        )}

        <SegmentedField
          field={{
            label: "¿Hasta cuándo debería mantenerse activa?",
            required: true,
            helperText: "Podrás marcarla como resuelta o extender su vigencia después de publicarla.",
            options: [
              { value: "7d", label: "7 días" },
              { value: "14d", label: "14 días" },
              { value: "30d", label: "30 días" },
              { value: "custom", label: "Hasta una fecha" },
              { value: "none", label: "Sin vencimiento" },
            ],
          }}
          value={expiryOption}
          onChange={(value) => setValue("expiryOption", value as PostFormValues["expiryOption"], { shouldValidate: true })}
        />

        {expiryOption === "custom" && (
          <Controller
            name="expiresAt"
            control={control}
            rules={{
              validate: (value, values) => values.expiryOption !== "custom" || !!value || "Elige una fecha.",
            }}
            render={({ field, fieldState }) => (
              <TextInputField
                field={{
                  key: "expiresAt",
                  kind: "date",
                  label: "Fecha de vencimiento",
                  required: true,
                }}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        )}
      </StepSection>
    </StepShell>
  );
}
