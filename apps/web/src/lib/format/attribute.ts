import type { FieldSchema } from "@/lib/types/field-schema";
import type { AttributeValue } from "@/lib/types/post";

/** Pages render on the server too, so dates can't depend on the machine's time zone. */
const TIME_ZONE = "America/Santiago";

const dateTimeFormat = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});
const instantDateFormat = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: TIME_ZONE });
/** "2026-01-31" parses as midnight UTC: reading it in any other zone could shift the day. */
const calendarDateFormat = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "UTC" });

function formatWith(format: Intl.DateTimeFormat, value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : format.format(date);
}

/** Day of an ISO 8601 instant, e.g. "31 de enero de 2026". */
export function formatDate(iso: string): string {
  return formatWith(instantDateFormat, iso);
}

/** Human-readable value of a category attribute, or "—" when it has none. */
export function formatAttributeValue(field: FieldSchema, value: AttributeValue | undefined): string {
  if (value === undefined || value === "") return "—";
  if (field.kind === "currency") return `$${Number(value).toLocaleString("es-CL")}`;
  if (typeof value === "boolean") return value ? "Sí" : "No";

  const optionLabel = (item: string) => field.options?.find((option) => option.value === item)?.label ?? item;
  if (Array.isArray(value)) return value.map(optionLabel).join(", ");
  if (typeof value === "number") {
    // Only quantities get thousands separators: a year has no unit and must stay "2003".
    return field.unit ? `${value.toLocaleString("es-CL")} ${field.unit}` : String(value);
  }

  if (field.kind === "date") return formatWith(calendarDateFormat, value);
  if (field.kind === "datetime") return formatWith(dateTimeFormat, value);
  return field.unit ? `${optionLabel(value)} ${field.unit}` : optionLabel(value);
}
