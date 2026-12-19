"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { CheckCircle2 } from "lucide-react";
import type { Category } from "@/lib/types/category";
import type { Comuna, Region, Sector } from "@/lib/types/location";
import type { FieldSchema } from "@/lib/types/field-schema";
import { categoriesApi, locationsApi, postsApi } from "@/lib/api";
import { env } from "@/lib/config/env";
import { HttpError } from "@/lib/http/http-client";
import { Stepper } from "./Stepper";
import { POST_FORM_DEFAULT_VALUES, type PostFormValues } from "./types";
import { buildPostDraft } from "./build-draft";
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

const GENERIC_ERROR = "Ocurrió un error inesperado. Intenta nuevamente.";

function errorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    // Uploads aren't live on the backend yet: say so instead of a bare 404.
    if (error.status === 404 && error.code === "error_desconocido") {
      return "Esta función aún no está disponible en el servidor. Prueba publicar sin fotos.";
    }
    return error.message;
  }
  return GENERIC_ERROR;
}

/** Loads a list whenever `key` is set; returns [] while it's blank. */
function useDependentList<T>(key: string | undefined, load: (key: string) => Promise<T[]>, onError: (e: unknown) => void) {
  const [state, setState] = useState<{ key?: string; items: T[] }>({ items: [] });

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    load(key)
      .then((items) => {
        if (!cancelled) setState({ key, items });
      })
      .catch((error) => {
        if (!cancelled) onError(error);
      });
    return () => {
      cancelled = true;
    };
  }, [key, load, onError]);

  // The key can go blank again (e.g. proposing a new category) without the
  // effect firing, so only hand out items that belong to the current key.
  return key && state.key === key ? state.items : [];
}

const listComunas = (regionId: string) => locationsApi.listComunas(regionId);
const listSectores = (comunaId: string) => locationsApi.listSectores(comunaId);
const getFieldSchema = (categoryId: string) => categoriesApi.getFieldSchema(categoryId);

export function PostForm() {
  const methods = useForm<PostFormValues>({
    defaultValues: POST_FORM_DEFAULT_VALUES,
    mode: "onSubmit",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [regiones, setRegiones] = useState<Region[]>([]);
  const [allSectores, setAllSectores] = useState<Sector[]>([]);
  const [loadError, setLoadError] = useState<string>();
  const [submitError, setSubmitError] = useState<string>();
  const [proposalFailed, setProposalFailed] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string>();
  const errorRef = useRef<HTMLParagraphElement>(null);

  // The publish button sits at the bottom of a long page: bring the error into view.
  useEffect(() => {
    if (submitError) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [submitError]);

  const categoryId = useWatch({ control: methods.control, name: "categoryId" });
  const proposingNewCategory = useWatch({ control: methods.control, name: "proposingNewCategory" });
  const fallbackCategoryId = useWatch({ control: methods.control, name: "fallbackCategoryId" });
  const regionId = useWatch({ control: methods.control, name: "regionId" });
  const comunaId = useWatch({ control: methods.control, name: "comunaId" });

  // A proposed category is published under its fallback, so that's the schema it must satisfy.
  const schemaCategoryId = proposingNewCategory ? fallbackCategoryId : categoryId;

  const handleLoadError = useCallback((error: unknown) => setLoadError(errorMessage(error)), []);

  const loadCatalog = useCallback(() => {
    Promise.all([categoriesApi.listCategories(), locationsApi.listRegiones(), locationsApi.listAllSectores()])
      .then(([categoryList, regionList, sectorList]) => {
        setCategories(categoryList);
        setRegiones(regionList);
        setAllSectores(sectorList);
      })
      .catch(handleLoadError);
  }, [handleLoadError]);

  useEffect(loadCatalog, [loadCatalog]);

  const activeCategoryFields: FieldSchema[] = useDependentList(schemaCategoryId, getFieldSchema, handleLoadError);
  const comunas: Comuna[] = useDependentList(regionId, listComunas, handleLoadError);
  const activeSectores: Sector[] = useDependentList(comunaId, listSectores, handleLoadError);

  const steps = useMemo<StepId[]>(() => ["category", "details", "logistics", "summary"], []);

  const activeStep = steps[stepIndex];

  async function goNext() {
    const fieldsToValidate: string[] =
      activeStep === "category"
        ? ["categoryId", "proposedCategoryName", "fallbackCategoryId"]
        : activeStep === "details"
          ? ["title", "description", ...activeCategoryFields.map((field) => `attributes.${field.key}`)]
          : activeStep === "logistics"
            ? ["regionId", "comunaId", "contactValue", "expiresAt"]
            : [];

    const valid = fieldsToValidate.length === 0 || (await methods.trigger(fieldsToValidate as never));
    if (!valid) return;
    setStepIndex((index) => Math.min(index + 1, steps.length - 1));
  }

  function goBack() {
    setSubmitError(undefined);
    setStepIndex((index) => Math.max(index - 1, 0));
  }

  async function handleSubmit() {
    const values = methods.getValues();
    setIsSubmitting(true);
    setSubmitError(undefined);

    let slug: string;
    try {
      ({ slug } = await postsApi.createPost(buildPostDraft(values, activeCategoryFields)));
    } catch (error) {
      setSubmitError(errorMessage(error));
      setIsSubmitting(false);
      return;
    }

    // The post is already live at this point: a failed proposal must not make
    // the user publish it twice, so it's only reported on the success screen.
    if (values.proposingNewCategory) {
      try {
        await categoriesApi.proposeCategory({
          name: values.proposedCategoryName?.trim() ?? "",
          proposedSubcategoryName: values.proposedSubcategoryName?.trim(),
          fallbackCategoryId: values.fallbackCategoryId ?? "",
        });
      } catch {
        setProposalFailed(true);
      }
    }

    setIsSubmitting(false);
    setPublishedSlug(slug);
  }

  function resetForm() {
    methods.reset(POST_FORM_DEFAULT_VALUES);
    setStepIndex(0);
    setPublishedSlug(undefined);
    setProposalFailed(false);
    setSubmitError(undefined);
  }

  if (loadError && (categories.length === 0 || regiones.length === 0)) {
    return (
      <div className={styles.page}>
        <p className={styles.errorBanner}>
          {loadError}
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => {
              setLoadError(undefined);
              loadCatalog();
            }}
          >
            Reintentar
          </button>
        </p>
      </div>
    );
  }

  if (categories.length === 0 || regiones.length === 0) {
    return <div className={styles.page}>Cargando...</div>;
  }

  if (publishedSlug) {
    return (
      <div className={styles.page}>
        <div className={styles.successCard}>
          <span className={styles.successIcon}>
            <CheckCircle2 size={28} />
          </span>
          <p className={styles.successTitle}>¡Tu publicación ya está arriba!</p>
          <p className={styles.successDescription}>
            {proposalFailed
              ? "Ya es visible para la comunidad, pero no pudimos registrar tu propuesta de categoría. Puedes volver a proponerla más tarde."
              : "Ya es visible para la comunidad. Si propusiste una categoría nueva, te avisaremos apenas la revisemos."}
          </p>
          {/* Mock posts only live in this tab, so the server-rendered detail can't find them. */}
          {!env.useMocks && (
            <Link href={`/publicaciones/${publishedSlug}`} className={styles.viewLink}>
              Ver mi publicación
            </Link>
          )}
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

        {(submitError ?? loadError) && (
          <p ref={errorRef} className={styles.errorBanner} role="alert">
            {submitError ?? loadError}
          </p>
        )}

        {activeStep === "category" && <CategoryStep categories={categories} onNext={goNext} />}
        {activeStep === "details" && (
          <DetailsStep
            categoryName={categories.find((c) => c.id === schemaCategoryId)?.name ?? ""}
            fields={activeCategoryFields}
            onBack={goBack}
            onNext={goNext}
          />
        )}
        {activeStep === "logistics" && (
          <LogisticsStep
            regiones={regiones}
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
            regiones={regiones}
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
