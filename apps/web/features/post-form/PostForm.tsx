"use client";

import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { CheckCircle2 } from "lucide-react";
import type { Category } from "@/lib/types/category";
import type { Comuna, Sector } from "@/lib/types/location";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { PostDraft } from "@/lib/types/post";
import { categoriesApi, locationsApi, postsApi } from "@/lib/api";
import { Stepper } from "./Stepper";
import { POST_FORM_DEFAULT_VALUES, type PostFormValues } from "./types";
import { CategoryStep } from "./steps/CategoryStep";
import { DetailsStep } from "./steps/DetailsStep";
import { LogisticsStep } from "./steps/LogisticsStep";
import { SummaryStep } from "./steps/SummaryStep";
import styles from "./PostForm.module.css";

type StepId = "category" | "details" | "logistics" | "summary";

const STEP_LABELS: Record<StepId, string> = {
  category: "Categoría",
  details: "Tu publicación",
  logistics: "Ubicación, fotos y contacto",
  summary: "Resumen",
};

const CONTACT_METHOD_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  llamada: "Llamada telefónica",
  correo: "Correo",
  otro: "Contacto",
};

function buildContactString(values: PostFormValues): string | undefined {
  if (!values.contactMethod || !values.contactValue) return undefined;
  return `${CONTACT_METHOD_LABELS[values.contactMethod]}: ${values.contactValue}`;
}

function resolveExpiresAt(values: PostFormValues): string | undefined {
  if (values.expiryOption === "none") return undefined;
  if (values.expiryOption === "custom") return values.expiresAt;

  const days = { "7d": 7, "14d": 14, "30d": 30 }[values.expiryOption];
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function PostForm() {
  const methods = useForm<PostFormValues>({
    defaultValues: POST_FORM_DEFAULT_VALUES,
    mode: "onSubmit",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [sectores, setSectores] = useState<Sector[]>([]);
  const [allSectores, setAllSectores] = useState<Sector[]>([]);
  const [categoryFields, setCategoryFields] = useState<FieldSchema[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const categoryId = useWatch({ control: methods.control, name: "categoryId" });
  const comunaId = useWatch({ control: methods.control, name: "comunaId" });

  useEffect(() => {
    categoriesApi.listCategories().then(setCategories);
    locationsApi.listComunas().then(setComunas);
    locationsApi.listAllSectores().then(setAllSectores);
  }, []);

  useEffect(() => {
    if (!categoryId) return;
    let cancelled = false;
    categoriesApi.getFieldSchema(categoryId).then((schema) => {
      if (!cancelled) setCategoryFields(schema);
    });
    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  useEffect(() => {
    if (!comunaId) return;
    let cancelled = false;
    locationsApi.listSectores(comunaId).then((result) => {
      if (!cancelled) setSectores(result);
    });
    return () => {
      cancelled = true;
    };
  }, [comunaId]);

  // categoryId/comunaId can go blank again (e.g. proposing a new category) without a
  // matching effect firing, so derive the "active" lists here rather than resetting
  // state imperatively inside the effects above.
  const activeCategoryFields = categoryId ? categoryFields : [];
  const activeSectores = comunaId ? sectores : [];

  const steps = useMemo<StepId[]>(() => ["category", "details", "logistics", "summary"], []);

  const activeStep = steps[stepIndex];

  async function goNext() {
    const fieldsToValidate: string[] =
      activeStep === "category"
        ? ["categoryId", "proposedCategoryName", "fallbackCategoryId"]
        : activeStep === "details"
          ? ["title", "description", ...activeCategoryFields.map((field) => `attributes.${field.key}`)]
          : activeStep === "logistics"
            ? ["comunaId", "contactValue", "expiresAt"]
            : [];

    const valid = fieldsToValidate.length === 0 || (await methods.trigger(fieldsToValidate as never));
    if (!valid) return;
    setStepIndex((index) => Math.min(index + 1, steps.length - 1));
  }

  function goBack() {
    setStepIndex((index) => Math.max(index - 1, 0));
  }

  async function handleSubmit() {
    const values = methods.getValues();
    setIsSubmitting(true);

    const draft: PostDraft = {
      title: values.title ?? "",
      description: values.description ?? "",
      categoryId: values.proposingNewCategory ? (values.fallbackCategoryId ?? "") : (values.categoryId ?? ""),
      subcategoryId: values.subcategoryId,
      proposedCategory: values.proposingNewCategory
        ? {
            name: values.proposedCategoryName ?? "",
            proposedSubcategoryName: values.proposedSubcategoryName,
            fallbackCategoryId: values.fallbackCategoryId ?? "",
          }
        : undefined,
      comunaId: values.comunaId ?? "",
      sectorId: values.sectorId,
      attributes: values.attributes,
      images: values.images,
      contact: buildContactString(values),
      expiresAt: resolveExpiresAt(values),
    };

    try {
      await postsApi.createPost(draft);
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    methods.reset(POST_FORM_DEFAULT_VALUES);
    setStepIndex(0);
    setSubmitted(false);
  }

  if (categories.length === 0 || comunas.length === 0) {
    return <div className={styles.page}>Cargando...</div>;
  }

  if (submitted) {
    return (
      <div className={styles.page}>
        <div className={styles.successCard}>
          <span className={styles.successIcon}>
            <CheckCircle2 size={28} />
          </span>
          <p className={styles.successTitle}>¡Tu publicación ya está arriba!</p>
          <p className={styles.successDescription}>
            Ya es visible para la comunidad. Si propusiste una categoría nueva, te avisaremos apenas la revisemos.
          </p>
          <button type="button" className={styles.resetButton} onClick={resetForm}>
            Crear otra publicación
          </button>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className={`${styles.page} ${activeStep === "category" ? styles.pageWide : ""}`}>
        <div className={styles.header}>
          <h1 className={styles.heading}>Crear publicación</h1>
          <p className={styles.subheading}>Completa los pasos — se adaptan según lo que quieras publicar.</p>
        </div>
        <Stepper steps={steps.map((id) => ({ id, label: STEP_LABELS[id] }))} activeIndex={stepIndex} />

        {activeStep === "category" && <CategoryStep categories={categories} onNext={goNext} />}
        {activeStep === "details" && (
          <DetailsStep
            categoryName={categories.find((c) => c.id === categoryId)?.name ?? ""}
            fields={activeCategoryFields}
            onBack={goBack}
            onNext={goNext}
          />
        )}
        {activeStep === "logistics" && (
          <LogisticsStep
            comunas={comunas}
            sectores={activeSectores}
            allSectores={allSectores}
            onBack={goBack}
            onNext={goNext}
          />
        )}
        {activeStep === "summary" && (
          <SummaryStep
            categories={categories}
            comunas={comunas}
            sectores={activeSectores}
            fields={activeCategoryFields}
            onBack={goBack}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </FormProvider>
  );
}
