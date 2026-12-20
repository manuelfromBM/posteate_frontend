import type { Category, IconKey } from "@/lib/types/category";
import type { FieldKind, FieldSchema } from "@/lib/types/field-schema";
import type { CategoriesApi } from "@/lib/api/categories-api";
import type { ProposedCategoryReviewStatus } from "@/lib/types/post";
import type {
  AtributoCategoriaDto,
  CategoriaDto,
  EstadoRevisionDto,
  ProponerCategoriaRequestDto,
  SolicitudCreadaDto,
  TipoDatoAtributo,
} from "@/lib/api/http/dto";
import { httpClient } from "@/lib/http/http-client";

/**
 * The backend identifies categories by slug and sends no icon, so the slug
 * doubles as the app's id and the icon stays static config here.
 */
const ICON_BY_SLUG: Record<string, IconKey> = {
  vehiculos: "car",
  inmuebles: "home",
  tecnologia: "sparkles",
  servicios: "wrench",
  empleos: "briefcase",
  mascotas: "paw-print",
  eventos: "party-popper",
};

const REVIEW_STATUS: Record<EstadoRevisionDto, ProposedCategoryReviewStatus> = {
  pendiente: "pending",
  aprobada: "approved",
  rechazada: "rejected",
};

const DEFAULT_ICON: IconKey = "tag";

const KIND_BY_DATA_TYPE: Record<TipoDatoAtributo, FieldKind> = {
  texto: "text",
  textoLargo: "textarea",
  numero: "number",
  booleano: "boolean",
  fecha: "date",
  fechaHora: "datetime",
  seleccion: "select",
  seleccionMultiple: "checkbox-group",
  url: "url",
};

/** Units that mean "this number is money" (the backend has no display hint for it). */
const CURRENCY_UNITS = new Set(["CLP", "$"]);

function toCategory(dto: CategoriaDto): Category {
  return {
    id: dto.slug,
    slug: dto.slug,
    name: dto.nombre,
    description: dto.descripcion,
    icon: ICON_BY_SLUG[dto.slug] ?? DEFAULT_ICON,
    subcategories: dto.subcategorias.map((sub) => ({ id: sub.slug, slug: sub.slug, name: sub.nombre })),
  };
}

function toFieldSchema(dto: AtributoCategoriaDto): FieldSchema {
  const isCurrency = dto.tipoDato === "numero" && dto.unidad !== undefined && CURRENCY_UNITS.has(dto.unidad);
  const options = dto.opciones?.map((option) => ({ value: option.valor, label: option.etiqueta }));

  // Few options read better as buttons than as a dropdown.
  let kind = isCurrency ? "currency" : KIND_BY_DATA_TYPE[dto.tipoDato];
  if (kind === "select" && options && options.length <= 3) kind = "segmented";

  return {
    key: dto.clave,
    kind,
    label: dto.etiqueta,
    required: dto.requerido,
    options,
    // The "$" prefix already says it's money.
    unit: isCurrency ? undefined : dto.unidad,
  };
}

export const httpCategoriesApi: CategoriesApi = {
  async listCategories() {
    const categorias = await httpClient.get<CategoriaDto[]>("/categorias");
    return categorias.map(toCategory);
  },
  async getFieldSchema(categoryId) {
    const atributos = await httpClient.get<AtributoCategoriaDto[]>(
      `/categorias/${encodeURIComponent(categoryId)}/atributos`,
    );
    return atributos.map(toFieldSchema);
  },
  async proposeCategory(proposal) {
    const body: ProponerCategoriaRequestDto = {
      nombre: proposal.name,
      nombreSubcategoriaPropuesta: proposal.proposedSubcategoryName || undefined,
      categoriaRespaldoSlug: proposal.fallbackCategoryId,
    };
    const solicitud = await httpClient.post<SolicitudCreadaDto>("/solicitudes-categoria", body);
    return REVIEW_STATUS[solicitud.estado];
  },
};
