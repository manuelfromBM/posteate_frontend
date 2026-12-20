import { Controller, useFormContext } from "react-hook-form";
import { Check, Plus } from "lucide-react";
import type { Category } from "@/lib/types/category";
import type { PostFormValues } from "@/features/post-form/types";
import { CATEGORY_ICONS } from "@/features/post-form/category-icons";
import { StepShell } from "@/features/post-form/StepShell";
import { SelectField } from "@/features/post-form/fields/SelectField";
import { CardSelectField } from "@/features/post-form/fields/CardSelectField";
import { TextInputField } from "@/features/post-form/fields/TextInputField";
import styles from "@/features/post-form/fields/CardSelectField.module.css";

interface CategoryStepProps {
  categories: Category[];
  onNext: () => void;
}

export function CategoryStep({ categories, onNext }: CategoryStepProps) {
  const { control, watch, setValue } = useFormContext<PostFormValues>();
  const proposingNewCategory = watch("proposingNewCategory");
  const selectedCategoryId = watch("categoryId");
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);

  function toggleProposeNew(categoryIdOnChange: (value: string | undefined) => void) {
    setValue("proposingNewCategory", true);
    categoryIdOnChange(undefined);
    setValue("subcategoryId", undefined);
  }

  const nextLabel = proposingNewCategory
    ? undefined
    : selectedCategory
      ? `Continuar con ${selectedCategory.name}`
      : undefined;

  return (
    <StepShell
      eyebrow="Paso 1"
      title="¿Qué quieres publicar?"
      description="Elige la categoría que más se acerque. Según tu elección te pediremos datos específicos para esa categoría."
      onNext={onNext}
      nextLabel={nextLabel}
    >
      <Controller
        name="categoryId"
        control={control}
        rules={{
          validate: (value, values) => values.proposingNewCategory || !!value || "Elige una categoría para continuar.",
        }}
        render={({ field, fieldState }) => (
          <>
            <div className={styles.grid}>
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.icon];
                const selected = category.id === field.value && !proposingNewCategory;
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`${styles.card} ${selected ? styles.cardSelected : ""}`}
                    onClick={() => {
                      field.onChange(category.id);
                      setValue("proposingNewCategory", false);
                      setValue("subcategoryId", undefined);
                    }}
                    aria-pressed={selected}
                  >
                    {selected && (
                      <span className={styles.cardCheck}>
                        <Check size={13} strokeWidth={3} />
                      </span>
                    )}
                    <span className={styles.cardIcon}>
                      <Icon size={18} />
                    </span>
                    <span className={styles.cardBody}>
                      <span className={styles.cardTitle}>{category.name}</span>
                      <span className={styles.cardDescription}>{category.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedCategory && !proposingNewCategory && (
              <p className={styles.selectionConfirmation}>
                <Check size={14} strokeWidth={3} />
                Categoría seleccionada: <strong>{selectedCategory.name}</strong>
              </p>
            )}

            <div className={styles.divider}>
              <span>¿No encuentras una categoría adecuada?</span>
            </div>

            <button
              type="button"
              className={`${styles.card} ${styles.cardMuted} ${proposingNewCategory ? styles.cardSelected : ""}`}
              onClick={() => toggleProposeNew(field.onChange)}
              aria-pressed={proposingNewCategory}
            >
              <span className={styles.cardIcon}>
                <Plus size={18} />
              </span>
              <span className={styles.cardBody}>
                <span className={styles.cardTitle}>Proponer una categoría nueva</span>
                <span className={styles.cardDescription}>
                  La publicamos igual, usando de momento la categoría más cercana, mientras la revisamos.
                </span>
              </span>
            </button>

            {fieldState.error && !proposingNewCategory && <p className={styles.stepError}>{fieldState.error.message}</p>}
          </>
        )}
      />

      {selectedCategory && selectedCategory.subcategories.length > 0 && (
        <CardSelectField
          field={{
            label: "Subcategoría",
            required: false,
            options: selectedCategory.subcategories.map((sub) => ({ value: sub.id, label: sub.name })),
          }}
          value={watch("subcategoryId")}
          onChange={(value) => setValue("subcategoryId", value)}
        />
      )}

      {proposingNewCategory && (
        <>
          <Controller
            name="proposedCategoryName"
            control={control}
            rules={{
              validate: (value, values) =>
                !values.proposingNewCategory || !!value || "Escribe un nombre para la categoría.",
            }}
            render={({ field, fieldState }) => (
              <TextInputField
                field={{
                  key: "proposedCategoryName",
                  kind: "text",
                  label: "Nombre de la categoría que propones",
                  required: true,
                  placeholder: "Ej: Ferias y mercados",
                }}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <TextInputField
            field={{
              key: "proposedSubcategoryName",
              kind: "text",
              label: "Subcategoría (opcional)",
              required: false,
              placeholder: "Ej: Feria de las pulgas",
            }}
            value={watch("proposedSubcategoryName")}
            onChange={(value) => setValue("proposedSubcategoryName", value as string)}
          />
          <Controller
            name="fallbackCategoryId"
            control={control}
            rules={{
              validate: (value, values) =>
                !values.proposingNewCategory || !!value || "Elige una categoría de respaldo.",
            }}
            render={({ field, fieldState }) => (
              <SelectField
                field={{
                  label: "Mientras se revisa, ¿en cuál categoría existente debería mostrarse?",
                  required: true,
                  helperText: "Tu publicación se verá normalmente bajo esta categoría desde ya.",
                  options: categories.map((category) => ({ value: category.id, label: category.name })),
                }}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </>
      )}
    </StepShell>
  );
}
