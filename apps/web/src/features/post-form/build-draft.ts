import type { FieldSchema } from "@/lib/types/field-schema";
import type { AttributeValue, ContactMethod, PostContact, PostDraft } from "@/lib/types/post";
import type { PostFormValues } from "./types";

/** Same rules the backend applies, so the user hears about it before publishing. */
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Phones are typed as "+56 9 1234 5678"; the backend wants digits only. */
export function normalizeContactValue(method: ContactMethod, value: string): string {
  const trimmed = value.trim();
  return method === "whatsapp" || method === "llamada" ? trimmed.replace(/[\s\-().]/g, "") : trimmed;
}

/** Returns an error message, or undefined when the value is valid for the method. */
export function validateContactValue(method: ContactMethod, value: string): string | undefined {
  const normalized = normalizeContactValue(method, value);
  if (!normalized) return "Completa este dato o quita el medio de contacto.";
  if ((method === "whatsapp" || method === "llamada") && !PHONE_PATTERN.test(normalized)) {
    return "Ingresa un número válido, por ejemplo +56 9 1234 5678.";
  }
  if (method === "correo" && !EMAIL_PATTERN.test(normalized)) {
    return "Ingresa un correo válido, por ejemplo nombre@correo.cl.";
  }
  return undefined;
}

function buildContact(values: PostFormValues): PostContact | undefined {
  if (!values.contactMethod || !values.contactValue) return undefined;
  return { method: values.contactMethod, value: normalizeContactValue(values.contactMethod, values.contactValue) };
}

const PRESET_DAYS = { "7d": 7, "14d": 14, "30d": 30 } as const;

function resolveExpiresAt(values: PostFormValues): string | undefined {
  if (values.expiryOption === "custom") {
    // The chosen day is valid until it ends, in the user's own time zone.
    return values.expiresAt ? new Date(`${values.expiresAt}T23:59:59`).toISOString() : undefined;
  }
  const date = new Date();
  date.setDate(date.getDate() + PRESET_DAYS[values.expiryOption]);
  return date.toISOString();
}

/**
 * Turns the raw form values into what the backend validates against the
 * category schema: unanswered fields are dropped, date-times become ISO 8601.
 * Numbers and booleans already come typed from their inputs.
 */
function buildAttributes(fields: FieldSchema[], values: PostFormValues["attributes"]): Record<string, AttributeValue> {
  const result: Record<string, AttributeValue> = {};
  for (const field of fields) {
    const value = values[field.key];
    if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) continue;
    if (typeof value === "number" && Number.isNaN(value)) continue;
    result[field.key] = field.kind === "datetime" && typeof value === "string" ? new Date(value).toISOString() : value;
  }
  return result;
}

export function buildPostDraft(values: PostFormValues, fields: FieldSchema[]): PostDraft {
  return {
    title: values.title?.trim() ?? "",
    description: values.description?.trim() ?? "",
    // A proposed category is published under its fallback while it's reviewed.
    categoryId: values.proposingNewCategory ? (values.fallbackCategoryId ?? "") : (values.categoryId ?? ""),
    subcategoryId: values.proposingNewCategory ? undefined : values.subcategoryId,
    regionId: values.regionId ?? "",
    comunaId: values.comunaId ?? "",
    sectorId: values.sectorId,
    attributes: buildAttributes(fields, values.attributes),
    images: values.images,
    contact: buildContact(values),
    expiresAt: resolveExpiresAt(values),
  };
}
