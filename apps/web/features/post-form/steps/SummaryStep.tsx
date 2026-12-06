import { useEffect, useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import type { Category } from "@/lib/types/category";
import type { Comuna, Sector } from "@/lib/types/location";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { PostFormValues } from "@/features/post-form/types";
import { CATEGORY_ICONS } from "@/features/post-form/category-icons";
import { StepShell } from "@/features/post-form/StepShell";
import styles from "./SummaryStep.module.css";

interface SummaryStepProps {
  categories: Category[];
  comunas: Comuna[];
  sectores: Sector[];
  fields: FieldSchema[];
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const CONTACT_METHOD_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  llamada: "Llamada telefónica",
  correo: "Correo",
  otro: "Contacto",
};

const EXPIRY_LABELS: Record<string, string> = {
  "7d": "7 días",
  "14d": "14 días",
  "30d": "30 días",
  none: "Sin vencimiento",
};

function formatAttributeValue(field: FieldSchema, value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (field.kind === "currency") return `$${Number(value).toLocaleString("es-CL")}`;
  if (Array.isArray(value)) {
    return value.map((item) => field.options?.find((o) => o.value === item)?.label ?? item).join(", ");
  }
  if (field.options) {
    return field.options.find((option) => option.value === value)?.label ?? String(value);
  }
  return field.unit ? `${value} ${field.unit}` : String(value);
}

export function SummaryStep({ categories, comunas, sectores, fields, onBack, onSubmit, isSubmitting }: SummaryStepProps) {
  const { control, watch, trigger } = useFormContext<PostFormValues>();
  const values = watch();

  const category = categories.find((c) => c.id === values.categoryId);
  const fallbackCategory = categories.find((c) => c.id === values.fallbackCategoryId);
  const subcategory = category?.subcategories.find((s) => s.id === values.subcategoryId);
  const comuna = comunas.find((c) => c.id === values.comunaId);
  const sector = sectores.find((s) => s.id === values.sectorId);
  const priceField = fields.find((f) => f.kind === "currency" && f.key === "precio");
  const priceValue = priceField ? values.attributes[priceField.key] : undefined;

  const coverUrl = useMemo(
    () => (values.images[0] ? URL.createObjectURL(values.images[0]) : undefined),
    [values.images],
  );
  useEffect(() => {
    return () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
    };
  }, [coverUrl]);

  const CategoryIcon = category ? CATEGORY_ICONS[category.icon] : undefined;

  const contactLabel = values.contactMethod
    ? `${CONTACT_METHOD_LABELS[values.contactMethod]}: ${values.contactValue || "—"}`
    : "—";
  const expiryLabel = values.expiryOption === "custom" ? values.expiresAt ?? "—" : EXPIRY_LABELS[values.expiryOption];

  async function handlePublish() {
    const valid = await trigger("confirmed");
    if (!valid) return;
    onSubmit();
  }

  return (
    <StepShell
      eyebrow="Paso 4"
      title="Revisa antes de publicar"
      description="Así se verá tu publicación."
      onBack={onBack}
      onNext={handlePublish}
      nextLabel="Publicar"
      isSubmitting={isSubmitting}
    >
      {values.proposingNewCategory && (
        <p className={styles.notice}>
          Estás proponiendo la categoría &quot;{values.proposedCategoryName}&quot;. Tu publicación se mostrará de
          inmediato en &quot;{fallbackCategory?.name}&quot; mientras el equipo de Posteate revisa tu propuesta.
        </p>
      )}

      <div className={styles.previewCard}>
        <div className={styles.previewCover}>
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverUrl} alt="" className={styles.previewImage} />
          ) : (
            CategoryIcon && <CategoryIcon size={28} />
          )}
        </div>
        <div className={styles.previewBody}>
          <span className={styles.previewBadge}>
            {values.proposingNewCategory ? values.proposedCategoryName : category?.name}
            {subcategory ? ` · ${subcategory.name}` : ""}
          </span>
          <p className={styles.previewTitle}>{values.title || "Sin título"}</p>
          {priceValue !== undefined && priceValue !== "" && (
            <p className={styles.previewPrice}>${Number(priceValue).toLocaleString("es-CL")}</p>
          )}
          <p className={styles.previewMeta}>
            {comuna?.name}
            {sector ? `, ${sector.name}` : ""}
          </p>
          {values.description && <p className={styles.previewDescription}>{values.description}</p>}
        </div>
      </div>

      {fields.length > 0 && (
        <div className={styles.section}>
          <p className={styles.sectionTitle}>Detalles</p>
          {fields.map((field) => (
            <div key={field.key} className={styles.row}>
              <span className={styles.rowLabel}>{field.label}</span>
              <span className={styles.rowValue}>{formatAttributeValue(field, values.attributes[field.key])}</span>
            </div>
          ))}
        </div>
      )}

      <div className={styles.section}>
        <p className={styles.sectionTitle}>Extra</p>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Fotos</span>
          <span className={styles.rowValue}>{values.images.length}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Contacto</span>
          <span className={styles.rowValue}>{contactLabel}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Vigencia</span>
          <span className={styles.rowValue}>{expiryLabel}</span>
        </div>
      </div>

      <Controller
        name="confirmed"
        control={control}
        rules={{ required: "Confirma que la información es correcta para poder publicar." }}
        render={({ field, fieldState }) => (
          <div>
            <label className={styles.confirmRow}>
              <input
                type="checkbox"
                className={styles.confirmCheckbox}
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              />
              Confirmo que la información de esta publicación es correcta.
            </label>
            {fieldState.error && <p className={styles.confirmError}>{fieldState.error.message}</p>}
          </div>
        )}
      />
    </StepShell>
  );
}
